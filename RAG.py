import ollama
from pymongo import MongoClient
from pymongo.server_api import ServerApi
import numpy as np
from dotenv import load_dotenv
import os
load_dotenv()

# MongoDB Atlas Configuration
MONGODB_URI = os.getenv('MONGODB_URI')
DATABASE_NAME = os.getenv('DB_NAME')
VECTOR_COLLECTION = os.getenv('Vector_DB')
KNOWLEDGE_COLLECTION = os.getenv('Mongo_DB')

# Model Configuration
EMBEDDING_MODEL = 'hf.co/CompendiumLabs/bge-base-en-v1.5-gguf'
LANGUAGE_MODEL = 'hf.co/bartowski/Llama-3.2-1B-Instruct-GGUF'


class MongoDBRAG:
    def __init__(self, connection_string, database_name):
        """Initialize MongoDB connection"""
        self.client = MongoClient(connection_string, server_api=ServerApi('1'))
        self.db = self.client[database_name]
        self.vector_collection = self.db[VECTOR_COLLECTION]
        self.knowledge_collection = self.db[KNOWLEDGE_COLLECTION]
        
        # Test connection
        try:
            self.client.admin.command('ping')
            print("Successfully connected to MongoDB Atlas!")
        except Exception as e:
            print(f"Error connecting to MongoDB: {e}")
    
    def cosine_similarity(self, a, b):
        """Calculate cosine similarity between two vectors"""
        dot_product = sum([x * y for x, y in zip(a, b)])
        norm_a = sum([x ** 2 for x in a]) ** 0.5
        norm_b = sum([x ** 2 for x in b]) ** 0.5
        return dot_product / (norm_a * norm_b)
    
    def get_query_embedding(self, query):
        """Generate embedding for the query"""
        embedding = ollama.embed(model=EMBEDDING_MODEL, input=query)['embeddings'][0]
        return embedding
    
    def retrieve_from_mongodb(self, query, top_n=3):
        """
        Retrieve relevant documents from MongoDB Atlas using vector similarity
        """
        # Get query embedding
        query_embedding = self.get_query_embedding(query)
        
        # Fetch all documents from VectorDB collection
        all_docs = list(self.vector_collection.find({}))
        
        if not all_docs:
            print("No documents found in VectorDB collection!")
            return []
        
        similarities = []
        
        for doc in all_docs:
            # Extract embedding from document
            if 'embedding' in doc:
                # Handle both list and array of dicts format
                if isinstance(doc['embedding'], list):
                    if doc['embedding'] and isinstance(doc['embedding'][0], dict):
                        # Format: [{"$numberDouble": "value"}, ...]
                        doc_embedding = [float(item['$numberDouble']) for item in doc['embedding']]
                    else:
                        # Format: [value1, value2, ...]
                        doc_embedding = doc['embedding']
                    
                    # Calculate similarity
                    similarity = self.cosine_similarity(query_embedding, doc_embedding)
                    similarities.append((doc, similarity))
        
        # Sort by similarity (highest first)
        similarities.sort(key=lambda x: x[1], reverse=True)
        
        # Return top_n results
        return [doc for doc, _ in similarities[:top_n]]
    
    def generate_single_itinerary(self, doc, query, max_words=150):
        """Generate itinerary for a single attraction"""
        context = doc.get('chunk', '')
        
        # Create instruction prompt for single attraction
        instruction_prompt = f"""You are a helpful travel assistant chatbot for Jharkhand tourism.
Create a detailed day itinerary for the following attraction ONLY.
Use ONLY the information from this specific attraction.
Keep the response up to {max_words} words maximum.
Include: morning/afternoon/evening activities, recommended dining from nearby restaurants, and accommodation suggestions.
Format the itinerary clearly for one attraction.

Attraction Information:
{context}
"""
        
        # Generate response using Ollama
        stream = ollama.chat(
            model=LANGUAGE_MODEL,
            messages=[
                {'role': 'system', 'content': instruction_prompt},
                {'role': 'user', 'content': f'Create a day itinerary for visiting this place based on: {query}'},
            ],
            stream=True,
        )
        
        # Collect response
        response = ""
        for chunk in stream:
            content = chunk['message']['content']
            response += content
        
        return response
    
    def generate_response(self, query, max_words=150):
        """Generate separate itineraries for each retrieved attraction"""
        # Retrieve relevant documents
        retrieved_docs = self.retrieve_from_mongodb(query, top_n=3)
        
        if not retrieved_docs:
            return "I don't have enough information to answer this question."
        
        print('\n' + '='*60)
        print('RETRIEVED ATTRACTIONS:')
        print('='*60)
        for i, doc in enumerate(retrieved_docs, 1):
            print(f'{i}. {doc.get("name", "Unknown")} - {doc.get("category", "Unknown")} ({doc.get("district", "Unknown")})')
        print('='*60 + '\n')
        
        # Generate separate itinerary for each attraction
        all_itineraries = []
        
        for i, doc in enumerate(retrieved_docs, 1):
            print(f'\n{"="*60}')
            print(f'ITINERARY {i}: {doc.get("name", "Unknown")}')
            print(f'Category: {doc.get("category", "Unknown")} | District: {doc.get("district", "Unknown")}')
            print(f'{"="*60}\n')
            
            itinerary = self.generate_single_itinerary(doc, query, max_words)
            print(itinerary)
            print(f'\n{"="*60}\n')
            
            all_itineraries.append({
                'attraction_name': doc.get('name', 'Unknown'),
                'category': doc.get('category', 'Unknown'),
                'district': doc.get('district', 'Unknown'),
                'itinerary': itinerary
            })
        
        return all_itineraries
    
    def add_attraction_to_vectordb(self, attraction_doc):
        """
        Add a new attraction to the VectorDB collection
        This function reads from Knowledge collection and creates embeddings
        """
        # Create chunk from attraction data
        chunk = f"""
Name: {attraction_doc.get('name', 'N/A')}
Category: {attraction_doc.get('category', 'N/A')}
District: {attraction_doc.get('district', 'N/A')}
Description: {attraction_doc.get('description', 'N/A')}
Tags: {', '.join(attraction_doc.get('tags', []))}
Activities: {', '.join(attraction_doc.get('activities', []))}
Best Season: {', '.join(attraction_doc.get('best_season', []))}
Best For: {', '.join(attraction_doc.get('best_for', []))}
Nearby Hotels: {', '.join(attraction_doc.get('nearby_hotels', []))}
Nearby Restaurants: {', '.join(attraction_doc.get('nearby_restaurants', []))}
Budget Level: {attraction_doc.get('budget_level', 'N/A')}
"""
        
        # Generate embedding
        embedding = ollama.embed(model=EMBEDDING_MODEL, input=chunk)['embeddings'][0]
        
        # Create vector document
        vector_doc = {
            "attraction_id": attraction_doc.get('_id'),
            "id": attraction_doc.get('id'),
            "name": attraction_doc.get('name'),
            "category": attraction_doc.get('category'),
            "district": attraction_doc.get('district'),
            "chunk": chunk,
            "embedding": embedding,
            "tags": attraction_doc.get('tags', []),
            "best_for": attraction_doc.get('best_for', []),
            "activities": attraction_doc.get('activities', []),
            "budget_level": attraction_doc.get('budget_level', 'Budget')
        }
        
        # Insert into VectorDB collection
        result = self.vector_collection.insert_one(vector_doc)
        print(f"Added attraction '{attraction_doc.get('name')}' to VectorDB with id: {result.inserted_id}")
        
        return result.inserted_id
    
    def bulk_populate_vectordb(self):
        """
        Populate VectorDB collection from Knowledge collection
        """
        # Get all attractions from Knowledge collection
        attractions = list(self.knowledge_collection.find({}))
        
        print(f"Found {len(attractions)} attractions in Knowledge collection")
        
        for i, attraction in enumerate(attractions):
            try:
                self.add_attraction_to_vectordb(attraction)
                print(f"Processed {i+1}/{len(attractions)} attractions")
            except Exception as e:
                print(f"Error processing attraction {attraction.get('name', 'Unknown')}: {e}")
        
        print("Bulk population completed!")
    
    def close(self):
        """Close MongoDB connection"""
        self.client.close()
        print("MongoDB connection closed.")


# Example usage
def main():
    # Initialize RAG system
    connection_string = MONGODB_URI
    
    rag = MongoDBRAG(connection_string, DATABASE_NAME)
    
    # Optional: Populate VectorDB from Knowledge collection (run once)
    # Uncomment the line below if you need to populate the VectorDB collection
    # rag.bulk_populate_vectordb()
    
    # Interactive query loop
    print("\n=== Jharkhand Tourism RAG Chatbot ===")
    print("Type 'exit' to quit\n")
    
    while True:
        query = input("Ask me about tourist attractions: ")
        
        if query.lower() in ['exit', 'quit', 'q']:
            break
        
        if not query.strip():
            continue
        
        rag.generate_response(query, max_words=150)
        print("\n" + "="*60 + "\n")
    
    # Close connection
    rag.close()


if __name__ == "__main__":
    main()