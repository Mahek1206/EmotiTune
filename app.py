from fastapi import FastAPI
from pydantic import BaseModel, Field
import pandas as pd
import tensorflow as tf
import numpy as np
import pickle
from fastapi.middleware.cors import CORSMiddleware
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing.sequence import pad_sequences

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows requests from any web page or preview window
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

emotion_model = load_model("emotional_model_bigru.keras")

with open("tokenizer.pkl", "rb") as file: 
    token = pickle.load(file)

with open("encoder.pkl", "rb") as file: 
    encoder = pickle.load(file)

song_datasets = pd.read_excel("song_with_emotion.xlsx")

class Input(BaseModel):
    text: str = Field(min_length=1, max_length=12000)

@app.get("/")
def greeting():
    return {"messge" : "Welcome to Emotion Based Song Recommendation API"}

@app.post("/predict")
def predict(data: Input):
    text = data.text
    seq = token.texts_to_sequences([text])
    pad_seq = pad_sequences(seq, padding="post", maxlen=75)
    prediction = emotion_model.predict(pad_seq, verbose=0)
    emotion_index = np.argmax(prediction, axis=1)[0]
    predict_emotion = encoder.inverse_transform([emotion_index])[0]
    songs = song_datasets[song_datasets["song_type"].astype(str).str.lower() == predict_emotion.lower()]
    recommended_songs = songs[[
        "title", "subtitle", "song_type", "image", "language", "spotify_id", "spotify_track_url"
    ]]
    songs_list = recommended_songs.to_dict(
            orient="records"
        )
    return {
            "input_text": text,
            "predicted_emotion": predict_emotion,
            "total_songs": len(songs_list),
            "songs": songs_list
        }