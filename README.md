# 🗺️ RAG Explorer

<div align="center">

![RAG Explorer](https://img.shields.io/badge/RAG-Explorer-4A90E2?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJMMTMuMDkgOC4yNkwyMCA5TDEzLjA5IDE1Ljc0TDEyIDIyTDEwLjkxIDE1Ljc0TDQgOUwxMC45MSA4LjI2TDEyIDJaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4K)<br/>
**A Powerful Retrieval-Augmented Generation System for Tourist Attractions**

[![Python](https://img.shields.io/badge/Python-3.9+-blue.svg)](https://python.org)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![RAG](https://img.shields.io/badge/RAG-Powered-orange.svg)](https://github.com/your-username/rag-explorer)
[![Ollama](https://img.shields.io/badge/Ollama-Embeddings-red.svg)](https://ollama.ai)

*Discover tourist attractions with intelligent, context-aware responses*

</div>

---

## 🌟 Overview

RAG Explorer is a cutting-edge **Retrieval-Augmented Generation (RAG) system** that transforms how users discover and learn about tourist attractions. By combining advanced embedding technology with comprehensive attraction data, it delivers personalized, detailed responses about destinations, activities, and travel planning.

## ✨ Key Features

<table>
<tr>
<td width="33%">

### 🔍 **Smart Retrieval**
- Natural language query processing
- Ollama-powered embeddings
- Context-aware search results
- Similarity-based ranking

</td>
<td width="33%">

### 📊 **Rich Data**
- Comprehensive attraction profiles
- Location-based information
- Budget and accessibility details
- Safety ratings & popularity scores

</td>
<td width="33%">

### 🚀 **Easy Integration**
- RESTful API ready
- JSON-based data structure
- Extensible architecture
- Python SDK available

</td>
</tr>
</table>

---

## 🏗️ System Architecture

```mermaid
graph TD
    A[👤 User Query] --> B[🧠 Ollama Embeddings]
    B --> C[📊 Similarity Calculation]
    C --> D[🗄️ JSON Dataset]
    D --> E[🔄 RAG Processing]
    E --> F[📝 Generated Response]
    F --> G[✨ Formatted Output]
```

## 📋 What You Get

Each attraction provides comprehensive information:

<details>
<summary><b>📍 Location Details</b></summary>

- **District & Coordinates**: Precise geographic location
- **Accessibility**: Public transport, parking, wheelchair access
- **Safety Rating**: Community-verified safety scores

</details>

<details>
<summary><b>💰 Budget Information</b></summary>

- **Entry Fees**: Transparent pricing information
- **Budget Level**: Economy, Mid-range, or Luxury classification
- **Average Time**: Expected duration for visits

</details>

<details>
<summary><b>🎯 Experience Data</b></summary>

- **Best Season**: Optimal visiting times
- **Activities**: Available experiences and adventures
- **Target Audience**: Perfect for families, solo travelers, etc.

</details>

<details>
<summary><b>🏨 Nearby Services</b></summary>

- **Hotels**: Accommodation recommendations
- **Restaurants**: Dining options in the vicinity
- **Healthcare**: Nearby medical facilities

</details>

---

## 📊 Sample Data Structure

Here's what our comprehensive attraction data looks like:

```json
{
  "id": 8,
  "name": "🏞️ Seraikela Dam",
  "category": "Dam",
  "district": "Seraikela-Kharsawan",
  "description": "Beautiful dam located in Seraikela-Kharsawan district. Sightseeing awaits visitors.",
  "location": {
    "type": "Point",
    "coordinates": [84.976385, 23.648764]
  },
  "budget_level": "Luxury",
  "entry_fee": "₹50",
  "best_season": ["Monsoon", "Summer", "Winter"],
  "avg_time_spent": "2-3 hours",
  "opening_hours": "9:00 AM - 5:00 PM",
  "safety_rating": 3.9,
  "popularity_score": 21,
  "wheelchair_accessible": false,
  "parking_available": false,
  "public_transport": false,
  "tags": ["attraction", "tourism", "jharkhand"],
  "best_for": ["Adventure seekers", "Nature lovers", "Photographers", "Families"],
  "nearby_hotels": ["Hotel Capitol Hill", "Hotel Yuvraj Palace", "Treebo Hotels"],
  "nearby_restaurants": ["Local Dhaba", "Garden Restaurant", "Barista", "Punjabi Tadka"],
  "nearby_hospitals": ["Fortis Healthcare"],
  "activities": ["Cycling", "Shopping", "Cultural programs", "Meditation", "Star gazing", "Trekking"],
  "image_url": "https://example.com/images/attraction_8.jpg",
  "created_at": "2025-09-09T07:48:43.076192",
  "updated_at": "2025-09-16T07:48:43.076196"
}
```

---

## 🔄 How RAG Explorer Works

<div align="center">

```
🎯 Query Input → 🧠 Embedding Generation → 📊 Similarity Matching → 🔄 RAG Processing → ✨ Response
```

</div>

1. **📝 Query Input**: User submits natural language questions
2. **🧠 Embedding Generation**: Ollama converts queries into vector representations
3. **📊 Data Retrieval**: System calculates similarity scores with attraction database
4. **🔄 RAG Generation**: Contextual response generation with relevant attraction details
5. **✨ Formatted Output**: Clean, structured response with all relevant information

---

## ⚙️ Requirements

| Component | Version | Purpose |
|-----------|---------|---------|
| ![Python](https://img.shields.io/badge/Python-3.9+-blue) | 3.9+ | Core runtime |
| ![Ollama](https://img.shields.io/badge/Ollama-Latest-red) | Latest | Embedding generation |
| ![JSON](https://img.shields.io/badge/JSON-Dataset-green) | - | Attraction data storage |
| ![Flask/FastAPI](https://img.shields.io/badge/Web-Framework-orange) | Optional | Web interface |

---

## 🚀 Quick Start

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/rag-explorer.git
cd rag-explorer

# Install dependencies
pip install ollama

# Install ollama from the official webiste
