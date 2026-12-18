import firebase_admin
from firebase_admin import credentials, firestore

# Service account key moolama Firebase-a connect panrom
cred = credentials.Certificate("serviceAccountKey.json")
firebase_admin.initialize_app(cred)

db = firestore.client()