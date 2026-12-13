# 🎵 EmotiTune – Emotion-Based Song Recommendation System

**Discover music that matches how you feel!**

EmotiTune is an AI-powered emotion-based music recommendation web application that recommends songs according to the user's emotional state. It uses a deep learning model based on **Bidirectional Gated Recurrent Units (BiGRU)** to identify emotions from text and recommends songs that match the predicted emotion.

Users can either describe their feelings in natural language or directly select an emotion using an emoji. Based on the detected emotion, EmotiTune recommends songs from a curated music dataset and provides an integrated Spotify player to listen to the recommended tracks.

---

## ✨ Features

- **AI-Based Emotion Detection:** Uses a trained BiGRU deep learning model to classify emotions from text.
- **Text-Based Emotion Prediction:** Users can describe their feelings in their own words.
- **Emoji-Based Emotion Selection:** Users can directly select their mood using emotion cards.
- **Seven Emotion Categories:** Supports anger, fear, joy, love, sadness, neutral, and surprise.
- **Personalized Music Recommendations:** Recommends songs based on the predicted emotion.
- **Spotify Integration:** Allows users to play recommended songs using the embedded Spotify player.
- **Album Artwork:** Displays song thumbnails and album images.
- **Multilingual Music Dataset:** Includes song information and language metadata.
- **Responsive User Interface:** Provides a modern, responsive interface for desktop, tablet, and mobile devices.

---

## 🧠 Emotion Detection System

EmotiTune uses a **Bidirectional GRU (BiGRU)** neural network for text-based emotion classification.

The model analyzes the input sentence and predicts one of the following seven emotions:

| Emotion | Description |
|---|---|
| 😊 Joy | Happiness, excitement, and positivity |
| 😢 Sadness | Sadness, loneliness, and disappointment |
| 💗 Love | Love, affection, and warmth |
| 😠 Anger | Anger, frustration, and irritation |
| 😨 Fear | Fear, worry, and nervousness |
| 😮 Surprise | Amazement and unexpected feelings |
| 😐 Neutral | Calm and emotionally neutral feelings |

### Model Architecture

The emotion classification model consists of the following layers:

1. **Embedding Layer:** Converts input words into dense vector representations.
2. **First Bidirectional GRU Layer:** Learns contextual information from both directions.
3. **Dropout Layer:** Helps reduce overfitting.
4. **Second Bidirectional GRU Layer:** Extracts additional contextual features.
5. **Dropout Layer:** Improves generalization.
6. **Third Bidirectional GRU Layer:** Learns the final sequence representation.
7. **Dropout Layer:** Regularization.
8. **Dense Output Layer:** Uses Softmax activation to predict one of seven emotion classes.

### Model Configuration

| Parameter | Value |
|---|---|
| Model | Bidirectional GRU (BiGRU) |
| Vocabulary Size | 15,000 |
| Embedding Dimension | 60 |
| Maximum Sequence Length | 75 |
| GRU Units | 256 |
| Bidirectional GRU Layers | 3 |
| Dropout Rate | 0.5 |
| Output Classes | 7 |
| Optimizer | Adam |
| Loss Function | Sparse Categorical Crossentropy |
| Evaluation Metric | Accuracy |
| Maximum Epochs | 15 |
| Batch Size | 1000 |
| Early Stopping Patience | 4 |

### Text Preprocessing

The input text is processed before being passed to the model:

1. Tokenization using TensorFlow Keras Tokenizer.
2. Conversion of words into numerical sequences.
3. Vocabulary limited to 15,000 words.
4. Out-of-vocabulary words represented using `<OOV>`.
5. Padding and truncation to a maximum sequence length of 75.
6. Label encoding of emotion categories.

---

## 🎧 Music Recommendation System

After predicting the user's emotion, the application retrieves songs from the `song_with_emotion.xlsx` dataset.

The recommendation system filters songs using the predicted emotion and the dataset's `song_type` column.

For example:

- Predicted emotion: `love`
- Matching songs: Songs whose `song_type` is `love`.

The recommended songs contain information such as:

| Column | Description |
|---|---|
| title | Song title |
| subtitle | Artist and song information |
| type | Content type |
| song_type | Associated emotion |
| image | Album artwork URL |
| language | Song language |
| year | Release year |
| spotify_id | Spotify track ID |
| spotify_track_url | Spotify track URL |
| spotify_match_status | Spotify matching status |
| spotify_matched_title | Matched Spotify title |
| spotify_matched_artist | Matched Spotify artist |

### Spotify Integration

EmotiTune integrates Spotify's embedded player.

When a user selects a recommended song:

- The selected song's album artwork is displayed.
- Song title and artist information are displayed.
- An embedded Spotify player is loaded using the Spotify track ID.
- Users can listen to the song through the embedded player.
- Users can also open the track directly on Spotify.

---

## 🛠️ Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript
- Google Fonts

### Backend
- Python
- FastAPI
- Pydantic
- Pandas
- NumPy

### Machine Learning and Deep Learning
- TensorFlow
- Keras
- Bidirectional GRU
- Scikit-learn

### Dataset and Storage
- Hugging Face Datasets
- Excel (.xlsx)
- Pickle (.pkl)

### Music Integration
- Spotify Embedded Player

---

## 📂 Project Structure

```text
EmotiTune/
│
├── app.py
│
├── model.py
│
├── emotional_model_bigru.keras
├── tokenizer.pkl
├── encoder.pkl
│
├── song_with_emotion.xlsx
│
├── index.html
├── style.css
├── script.js
│
├── requirements.txt
│
├── README.md
│
└── .gitignore
```

**File descriptions:**

| File | Purpose |
|---|---|
| `app.py` | FastAPI backend and emotion-based recommendation API |
| `model.py` | Model training and preprocessing code |
| `emotional_model_bigru.keras` | Trained BiGRU emotion classification model |
| `tokenizer.pkl` | Saved text tokenizer |
| `encoder.pkl` | Saved emotion label encoder |
| `song_with_emotion.xlsx` | Music recommendation dataset |
| `index.html` | Frontend structure |
| `style.css` | Frontend styling and responsive design |
| `script.js` | Frontend interactions and API integration |
| `requirements.txt` | Python dependencies |

---

## ⚙️ Installation and Setup

Follow these steps to run EmotiTune locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Mahek1206/EmotiTune.git
```

Navigate to the project directory:

```bash
cd EmotiTune
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

Activate the environment.

**Windows:**

```bash
venv\Scripts\activate
```

**Linux / macOS:**

```bash
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Prepare the Model Files

Make sure the following files are available in the project root directory:

- `emotional_model_bigru.keras`
- `tokenizer.pkl`
- `encoder.pkl`
- `song_with_emotion.xlsx`

The filenames must match those referenced in `app.py`.

### 5. Start the FastAPI Backend

Run:

```bash
uvicorn app:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

### 6. Access the API Documentation

FastAPI automatically provides interactive API documentation.

Open:

```text
http://127.0.0.1:8000/docs
```

### 7. Run the Frontend

Open `index.html` using a local development server, such as the VS Code Live Server extension.

Make sure the backend is running before using the recommendation functionality.

---

## 🔗 API Endpoints

EmotiTune uses FastAPI to communicate between the frontend and the emotion classification model.

### 1. Welcome Endpoint

**Endpoint:**

```http
GET /
```

Returns a welcome message from the API.

### 2. Emotion Prediction and Song Recommendation

**Endpoint:**

```http
POST /predict
```

**Request Body:**

```json
{
    "text": "I am feeling very happy today."
}
```

**Response Example:**

```json
{
    "input_text": "I am feeling very happy today.",
    "predicted_emotion": "joy",
    "total_songs": 10,
    "songs": [
        {
            "title": "Example Song",
            "subtitle": "Artist Name",
            "song_type": "joy",
            "image": "https://example.com/image.jpg",
            "language": "hindi",
            "spotify_id": "1234567890123456789012",
            "spotify_track_url": "https://open.spotify.com/track/1234567890123456789012"
        }
    ]
}
```

*Note: This is an illustrative response. Actual recommendations depend on the trained model and available dataset records.*

### Input Validation

The API validates user input using Pydantic.

- Minimum input length: 1 character.
- Maximum input length: 12,000 characters.

---

## 📊 Dataset

The project uses a music dataset named:

` song_with_emotion.xlsx `

The dataset contains song information, album artwork, language, Spotify track IDs, and emotion labels.

Each song is associated with one of the seven supported emotion categories through the `song_type` column.

Example:

| Song | Emotion | Language |
|---|---|---|
| Kesariya | Love | Hindi |
| Apna Bana Le | Love | Hindi |
| Tum Hi Ho | Love | Hindi |
| Ae Dil Hai Mushkil Title Track | Sadness | Hindi |
| Khairiyat | Sadness | Hindi |
| Bekhayali | Sadness | Hindi |

The dataset is used by the backend to retrieve songs matching the predicted emotion.

---

## 🔄 Application Workflow

The complete workflow of EmotiTune is:

```text
              USER
                |
                v
       Enter Feelings / Select Emoji
                |
                v
          Frontend (HTML)
                |
                v
        JavaScript API Request
                |
                v
          FastAPI Backend
                |
                v
         Text Preprocessing
                |
                v
       Tokenization and Padding
                |
                v
        Trained BiGRU Model
                |
                v
        Emotion Prediction
                |
                v
        Predicted Emotion
                |
                v
      Filter Music Dataset
                |
                v
       Recommended Songs
                |
                v
        Spotify Integration
                |
                v
         Enjoy Your Music!
```

---

## 🚀 Future Improvements

Some potential improvements for EmotiTune include:

- Add more music languages and genres.
- Expand the music recommendation dataset.
- Improve emotion classification performance.
- Introduce personalized recommendations based on listening history.
- Add user accounts and favorite playlists.
- Integrate additional music streaming platforms.
- Improve recommendations using song audio features.
- Deploy the application to a cloud platform.

---

## 🎯 Project Objective

The main objective of EmotiTune is to combine Natural Language Processing, Deep Learning, and Music Recommendation Systems to create an interactive music discovery experience.

By understanding the emotional context of a user's text, the system attempts to recommend songs that match their current mood.

**EmotiTune – Every Emotion Deserves a Soundtrack.** 🎶

---

## 👩‍💻 Author

**Project:** EmotiTune – Emotion-Based Song Recommendation System

**Domain:** Artificial Intelligence | Machine Learning | Deep Learning | Natural Language Processing

**Technologies:** Python, TensorFlow, BiGRU, FastAPI, HTML, CSS, JavaScript, Spotify

---

## 📜 License

This project is intended for educational and research purposes. Please ensure that music metadata, album artwork, and Spotify integrations are used in accordance with their respective terms and licensing requirements.