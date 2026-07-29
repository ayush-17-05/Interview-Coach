import os
import json
import re
# pyrefly: ignore [missing-import]
from langchain_ollama import ChatOllama
from rag import get_resume_context

llm = ChatOllama(
    model = "llama3.2"
)

def generate_questions(job_description:str)->list:
    context = get_resume_context(job_description)
    prompt = f"""You are an expert technical interviewer.
    Based on this candidate's resume:{context}
    And this job description:{job_description}
    Generate exactly 5 interview questions that are:
    1. Relevant to both the candidate's experience and the job requirements
    2. Mix of technical and behavioral questions
    3. Progressively challenging

    Return ONLY a JSON array of 5 strings, no explanation:
    ["question1", "question2", "question3", "question4", "question5"]
    """

    response = llm.invoke(prompt)
    content = response.content.strip()
    content = content.replace("```json","").replace("```","").strip()

    try:
        questions = json.loads(content)
        if isinstance(questions, list) and len(questions) > 0:
            return questions
    except Exception as e:
        print(f"Direct JSON parsing failed: {e}. Raw content: {content}")

    # Fallback 1: Extract JSON array using regex if conversational text surrounds it
    json_match = re.search(r'\[.*\]', content, re.DOTALL)
    if json_match:
        try:
            questions = json.loads(json_match.group(0))
            if isinstance(questions, list) and len(questions) > 0:
                return questions
        except Exception as e:
            print(f"Regex JSON parsing failed: {e}")

    # Fallback 2: Parse line by line if response was outputted as a list of text lines
    lines = [line.strip() for line in content.splitlines() if line.strip()]
    extracted = []
    for line in lines:
        cleaned = re.sub(r'^(?:\d+[\.\)]|\-|\*|Q\d+:?)\s*', '', line).strip('"\' ')
        if cleaned:
            extracted.append(cleaned)

    if len(extracted) >= 5:
        return extracted[:5]
    elif len(extracted) > 0:
        return extracted

    # Fallback 3: Return default questions if all parsing attempts fail
    print("Warning: Failed to parse LLM response into questions. Using default fallback questions.")
    return [
        "Can you describe your technical background and key projects relevant to this role?",
        "What was the most challenging technical problem you solved recently?",
        "How do you approach learning and adopting new technologies?",
        "Can you share an example of how you resolved a disagreement within a technical team?",
        "Where do you see yourself contributing most effectively in this position?"
    ]

def evaluate_answers(question:str,answer:str,job_description:str):
    """Stream evaluation of candidate's answer"""
    context = get_resume_context(question)
    prompt = f"""You are an expert technical interviewer evaluating a candidate's answer
    Job description:{job_description}
    Candidate's Resume context:{context}
    Interview question:{question}
    candidate's answer:{answer}
    Evaluate the answer and provide:
    1. Score: X/10
    2. What was good about this answer
    3. What could be improved
    4. A model answer for reference

    Be specific, constructive, and encouraging.
    """
    for chunk in llm.stream(prompt):
        if chunk.content:
            yield chunk.content

def generate_final_report(qa_history: list, job_description: str) -> str:
    """Generate overall interview report"""
    history_text = "\n\n".join([
        f"Q: {item['question']}\nA: {item['answer']}\nFeedback: {item['feedback']}"
        for item in qa_history
    ])

    prompt = f"""Based on this complete interview session for the job:
    {job_description}

    Interview History:
    {history_text}

    Generate a final interview report with:
    1. Overall Score: X/10
    2. Top 3 Strengths demonstrated
    3. Top 3 Areas to improve
    4. Hiring recommendation (Strong Yes / Yes / Maybe / No)
    5. One specific tip to improve chances

    Be honest but encouraging.
    """
    response = llm.invoke(prompt)
    return response.content


if __name__ == "__main__":
    jd = "We are looking for a Full Stack Developer with experience in React, Node.js, and MongoDB. Knowledge of real-time systems and WebRTC is a plus."
    questions = generate_questions(jd)
    for i, q in enumerate(questions, 1):
        print(f"Q{i}: {q}")