import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from celery.result import AsyncResult
from tasks import celery_app, run_yue_inference, STATIC_AUDIO_DIR

app = FastAPI(title="YuE AI Music Studio Backend")

# 彻底放开跨域控制
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 【核心增强】将生成的音频文件夹挂载到挂载点：http://127.0.0.1:8000/static_audio
app.mount("/static_audio", StaticFiles(directory=STATIC_AUDIO_DIR), name="static_audio")

class MusicGenerationRequest(BaseModel):
    genres: str
    lyrics: str

@app.post("/api/generate")
async def generate_music(payload: MusicGenerationRequest):
    if not payload.genres.strip() or not payload.lyrics.strip():
        raise HTTPException(status_code=400, detail="曲风或歌词不能为空")
    
    task = run_yue_inference.delay(payload.genres, payload.lyrics)
    return {"taskId": task.id, "status": "pending"}

@app.get("/api/tasks/{task_id}")
async def get_task_status(task_id: str):
    task_result = AsyncResult(task_id, app=celery_app)
    
    response = {
        "id": task_id,
        "status": "pending",
        "progress": 0
    }
    
    BACKEND_HOST = "http://127.0.0.1:8000"

    if task_result.state == "PENDING":
        response["status"] = "pending"
    elif task_result.state == "PROCESSING":
        response["status"] = "processing"
        meta = task_result.info or {}
        response["progress"] = meta.get("progress", 20)
    elif task_result.state == "SUCCESS":
        result_data = task_result.result
        response["status"] = "success"
        response["progress"] = 100
        # 加上后端 Host 前缀，拼成前端直接能塞进 <audio> 标签里播放的完美 URL
        response["audioUrl"] = f"{BACKEND_HOST}{result_data.get('audioUrl')}" if result_data.get('audioUrl') else ""
        response["instrumentalUrl"] = f"{BACKEND_HOST}{result_data.get('instrumentalUrl')}" if result_data.get('instrumentalUrl') else ""
        response["vocalUrl"] = f"{BACKEND_HOST}{result_data.get('vocalUrl')}" if result_data.get('vocalUrl') else ""
    elif task_result.state == "FAILURE":
        response["status"] = "failed"
        response["progress"] = 0
        
    return response

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)