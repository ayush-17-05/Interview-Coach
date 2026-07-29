from langchain_classic import text_splitter
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
# pyrefly: ignore [missing-import]
from langchain_ollama import OllamaEmbeddings
embeddings = OllamaEmbeddings(model="nomic-embed-text")
VECTORSTORE_PATH = "./faiss_index"

def process_resume(pdf_path:str)->str:
    loader = PyPDFLoader(pdf_path)
    document = loader.load()

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_overlap=100,
        chunk_size=500,
        length_function=len,
        separators=["\n\n","\n"," ",""]
    )
    chunks = text_splitter.split_documents(document)
    vectorstore = FAISS.from_documents(chunks, embeddings)
    vectorstore.save_local(VECTORSTORE_PATH)

    return f"Resume processed — {len(chunks)} chunks"

def get_resume_context(query:str,k:int=5)->str:
    vectorstore = FAISS.load_local(
        VECTORSTORE_PATH,
        embeddings,
        allow_dangerous_deserialization=True
    )
    docs = vectorstore.similarity_search(query, k=k)
    return "\n\n".join([doc.page_content for doc in docs])

if __name__ == "__main__":
    result = process_resume("Ayush_Udhani_Resume.pdf")
    print(result)
    
    context = get_resume_context("What are the candidate's skills?")
    print(context)
