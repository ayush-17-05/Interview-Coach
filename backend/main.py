from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import os
from rag import process_resume
from interviewer import generate_final_report,generate_questions,evaluate_answers

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins = ["*"],
    allow_methods = ["*"],
    allow_headers = ["*"]
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR,exist_ok=True)

sessions = {}

@app.post("/upload-resume")
async def upload_resume(file: UploadFile=File(...)):
    """Upload and process resume PDF"""
    file_path = f"{UPLOAD_DIR}/{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file,buffer)
    result = process_resume(file_path)
    return {"message":result}

class StartInterviewRequest(BaseModel):
    job_description:str
    session_id:str


@app.post("/start-interview")
async def start_interview(request: StartInterviewRequest):
    """Generate Interview Questions"""
    try:
        questions = generate_questions(request.job_description)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate questions: {str(e)}")

    sessions[request.session_id]={
        "job_description":request.job_description,
        "questions":questions,
        "current_question":0,
        "qa_history":[]
    }
    return {
        "questions":questions,
        "total":len(questions)
    }

class AnswerRequest(BaseModel):
    session_id:str
    question_index:int
    answer:str

@app.post("/evaluate-answer")
async def evaluate_answer(request:AnswerRequest):
    """Stream evaluation of answer"""
    session = sessions.get(request.session_id)
    if not session:
        raise HTTPException(status_code=404,detail="Session not found")
    question = session["questions"][request.question_index]
    job_description = session["job_description"]

    feedback_chunks=[]

    def stream_and_collect():
        for chunk in evaluate_answers(question, request.answer, job_description):
            feedback_chunks.append(chunk)
            yield chunk
        
        session["qa_history"].append({
            "question": question,
            "answer": request.answer,
            "feedback": "".join(feedback_chunks)
        })

    return StreamingResponse(
        stream_and_collect(),
        media_type="text/plain"
    )

class ReportRequest(BaseModel):
    session_id:str

@app.post("/final-report")
async def final_report(request:ReportRequest):
    """Generate final interview report"""
    session = sessions.get(request.session_id)
    if not session:
        raise HTTPException(status_code=404,detail="Session not found")
    report = generate_final_report(
        session["qa_history"],
        session["job_description"]
    )
    return {"report":report}

