from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import predict, geocode

app = FastAPI(title="AI Renewable Energy Recommender API", version="1.0.0")

# Configure CORS - Allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes
app.include_router(predict.router, prefix="/api", tags=["predictions"])
app.include_router(geocode.router, prefix="/api", tags=["geocoding"])

@app.get("/")
async def root():
    return {"message": "AI Renewable Energy Recommender API", "status": "running"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

