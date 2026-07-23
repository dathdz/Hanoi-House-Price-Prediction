## End-to-End Hanoi House Prediction Machine Learning Project
This project is an end-to-end Machine Learning application designed to predict the price of Hanoi houses based on 7 indicators. The system employs an industry-standard architecture that clearly separates the model training pipeline (offline training) from the online prediction service (online inference via API).

## List of Input Indicators Used
* District                      
* Type of housing               
* Legalpaper                   
* Number of floors                    
* Number of bedrooms                 
* Squared meter area               
* Price in million per square meter

## Main features
* **ML Pipeline**(`src/`): Automation ranging from feature preprocessing to training, hyperparameter optimization, and model packaging as artifacts (`.pkl`).
* **Backend API**(`sever/`): Built using **FastAPI**, featuring rigorous data validation with Pydantic and optimized single-load model initialization into memory via lifespan to ensure millisecond-level response times.
* **Frontend**(`client/`): A minimalist web interface that clearly displays the meaning of metrics (avoiding raw codes), automatically adjusts to screen sizes (Responsive CSS Grid), and handles asynchronous interactions via the JavaScript Fetch API.
* **DevOps & Automation**: Package the application efficiently using **Docker (leveraging multi-layer caching)** and set up an automated **CI/CD pipeline with GitHub Actions** to automatically run unit tests (`pytest`), build the Docker image, and push it to GitHub Packages (GHCR).

## Project structure
```
heart-disease-predictor/
├── .github/workflows/   # Automatic CI/CD (GitHub Actions)
├── client/              # User interface (HTML/CSS/JS)
├── data/                # Dataset
├── models/              # Model file (.pkl) and scaler after training
├── notebooks/           # Jupyter Notebooks (EDA and algorithm testing)
├── server/              # Backend FastAPI & Pydantic Schemas
├── src/                 # Preprocess and model train pipeline
├── tests/               # Unit Tests (Pytest)
├── Dockerfile           # Configuration file for packaging application into Container
└── requirements.txt     # Necessary libraries
```

## Guide to Local Installation and Execution
1. Environment Setup: **Python 3.13** or higher is required. Initialize a virtual environment and install the libraries:
```
# Create and activate virtual environment
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate

# Install necessary libraries
pip install -r requirements.txt
```

2. Train model (ML Pipeline)
Before running the application, activate the pipeline to preprocess the data and train the model, generating the model file:
`python -m src.pipeline`

3. Unit test
Make sure all logic functions and API pass the test
`python -m pytest`

4. Launch the Web & API application
Run the backend server (FastAPI will automatically serve the frontend interface mounted within it):
`uvicorn server.main:app --reload`
* **Application interface:** Open browser and visit `http://127.0.0.1:8000/ `
* **Interactive API documentation (Swagger UI):** Visit `http://127.0.0.1:8000/docs`

## Deployment with Docker
1. **Build docker image:**`docker build -t hanoi-house-app .`
2. **Run container:** `docker run -d -p 8000:8000 --name hanoi-house hanoi-house-app`
3. Visit `http://localhost:8000/` on browser.

## CI/CD Automation Pipeline (GitHub Actions)
Whenever source code is pushed to the main branch (main/master), the GitHub Actions system automatically triggers the following:
1. **CI Phase**: Initializes an isolated environment, and executes the full suite of unit tests (`pytest`).
2. **CD Phase**: If the testing phase succeeds, the system automatically logs in to the **GitHub Container Registry (GHCR)**, builds a new Docker image, and pushes it to the repository, making it ready for deployment to cloud environments (AWS, Azure, DigitalOcean, etc.).