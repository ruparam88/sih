import React, { useState, useRef } from 'react';
import { Upload, Send, MapPin, Calendar, DollarSign, Users, Camera, MessageCircle, Search, Star, Clock, Navigation } from 'lucide-react';

const TourismTestUI = () => {
  const [activeTab, setActiveTab] = useState('planner');
  const [plannerData, setPlannerData] = useState({
    budget: '',
    days: '',
    interests: [],
    groupSize: '',
    season: ''
  });
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [responses, setResponses] = useState({});
  const fileInputRef = useRef(null);

  const interests = [
    'Waterfalls', 'Temples', 'Wildlife', 'Adventure', 'Photography', 
    'History', 'Culture', 'Nature', 'Trekking', 'Spiritual'
  ];

  const seasons = ['Summer', 'Monsoon', 'Winter', 'Post-Monsoon'];

  const handleInterestToggle = (interest) => {
    setPlannerData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const callAPI = async (endpoint, data) => {
    setLoading(true);
    try {
      // Simulated API call - replace with actual endpoints
      const response = await fetch(`http://localhost:8000/api/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('API call failed:', error);
      // Return mock response for testing
      return {
        success: true,
        message: "Mock response - API not connected yet",
        data: endpoint === 'generate-itinerary' ? mockItinerary : mockGuideResponse,
        timestamp: new Date().toISOString()
      };
    } finally {
      setLoading(false);
    }
  };

  const generateItinerary = async () => {
    if (!plannerData.budget || !plannerData.days) {
      alert('Please fill in budget and days');
      return;
    }

    const response = await callAPI('generate-itinerary', plannerData);
    setResponses(prev => ({ ...prev, itinerary: response }));
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim()) return;

    const newMessage = {
      id: Date.now(),
      text: chatInput,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString(),
      image: imageFile ? imagePreview : null
    };

    setChatMessages(prev => [...prev, newMessage]);
    setChatInput('');

    // Prepare data for API
    const chatData = {
      message: chatInput,
      image: imageFile ? 'base64_image_data' : null,
      context: chatMessages.slice(-5) // Last 5 messages for context
    };

    const response = await callAPI('chat-guide', chatData);
    
    const botMessage = {
      id: Date.now() + 1,
      text: response.data?.response || response.message,
      sender: 'bot',
      timestamp: new Date().toLocaleTimeString(),
      attractions: response.data?.attractions || []
    };

    setChatMessages(prev => [...prev, botMessage]);
    setImageFile(null);
    setImagePreview('');
  };

  // eslint-disable-next-line no-unused-vars
  const searchAttractions = async () => {
    const response = await callAPI('search-attractions', { query: chatInput });
    setResponses(prev => ({ ...prev, search: response }));
  };

  // Mock responses for testing
  const mockItinerary = {
    title: "3-Day Jharkhand Adventure",
    total_budget: "₹15,000",
    itinerary: [
      {
        day: 1,
        title: "Ranchi Exploration",
        places: ["Hundru Falls", "Jagannath Temple"],
        activities: ["Photography", "Temple visit"],
        budget: "₹5,000",
        hotels: ["Hotel Ashoka International"],
        restaurants: ["Kaveri Restaurant", "Yellow Sapphire"]
      },
      {
        day: 2,
        title: "Natural Wonders",
        places: ["Dassam Falls", "Rock Garden"],
        activities: ["Trekking", "Picnic"],
        budget: "₹5,000",
        hotels: ["Radisson Blu Hotel"],
        restaurants: ["Pirates of Grill", "Local Dhaba"]
      }
    ]
  };

  const mockGuideResponse = {
    response: "This looks like Hundru Falls! It's a beautiful 98-meter waterfall near Ranchi. Here's what you need to know...",
    attractions: [
      {
        name: "Hundru Falls",
        category: "Waterfall", 
        description: "98-meter high waterfall",
        nearby_hospitals: ["Ranchi General Hospital"],
        nearby_restaurants: ["Highway Dhaba", "Local Food Stalls"]
      }
    ]
  };

  return (
   
    <div className="w-screen bg-gray-100">
      {/* Header */}
      <div className="bg-green-600 text-white p-4 shadow-lg">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <MapPin className="w-6 h-6" />
          Jharkhand Tourism AI Testing Interface
        </h1>
        <p className="text-green-100 mt-1">Test the AI Planner and Guide APIs</p>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white shadow-sm border-b">
        <div className="min-w-8xl mx-auto px-4">
          <div className="flex space-x-8 gap-y-2-5">
            <button
              onClick={() => setActiveTab('planner')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'planner'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Calendar className="w-4 h-max-4 inline mr-2" />
              Trip Planner AI
            </button>
            <button
              onClick={() => setActiveTab('guide')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'guide'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <MessageCircle className="w-4 h-4 inline mr-2" />
              AI Tourist Guide
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4">
        {activeTab === 'planner' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Planner Input */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-green-600" />
                Plan Your Trip
              </h2>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <DollarSign className="w-4 h-4 inline mr-1" />
                      Budget (₹)
                    </label>
                    <input
                      type="number"
                      value={plannerData.budget}
                      onChange={(e) => setPlannerData(prev => ({ ...prev, budget: e.target.value }))}
                      className="w-full text-[black] p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="e.g., 15000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Clock className="w-4 h-4 inline mr-1" />
                      Days
                    </label>
                    <input
                      type="number"
                      value={plannerData.days}
                      onChange={(e) => setPlannerData(prev => ({ ...prev, days: e.target.value }))}
                      className="w-full p-3 border text-[black] border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="e.g., 3"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Users className="w-4 h-4 inline mr-1" />
                      Group Size
                    </label>
                    <input
                      type="number"
                      value={plannerData.groupSize}
                      onChange={(e) => setPlannerData(prev => ({ ...prev, groupSize: e.target.value }))}
                      className="w-full p-3 border text-[black] border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="e.g., 4"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Season</label>
                    <select
                      value={plannerData.season}
                      onChange={(e) => setPlannerData(prev => ({ ...prev, season: e.target.value }))}
                      className="w-full p-3 border text-[#000000cd] border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    >
                      <option value="">Select Season</option>
                      {seasons.map(season => (
                        <option className='text-[#0000006c]' key={season} value={season}>{season}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Interests</label>
                  <div className="grid grid-cols-3 gap-2">
                    {interests.map(interest => (
                      <button
                        key={interest}
                        onClick={() => handleInterestToggle(interest)}
                        className={`p-2 text-sm rounded-lg border ${
                          plannerData.interests.includes(interest)
                            ? 'bg-green-100 border-green-500 text-green-700'
                            : 'bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {interest}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={generateItinerary}
                  disabled={loading}
                  className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Navigation className="w-4 h-4" />
                  )}
                  Generate Itinerary
                </button>
              </div>
            </div>

            {/* Itinerary Response */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Generated Itinerary</h2>
              {responses.itinerary ? (
                <div className="space-y-4">
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-green-800">{responses.itinerary.data?.title || 'Your Trip Plan'}</h3>
                    <p className="text-green-600">Total Budget: {responses.itinerary.data?.total_budget || 'Calculating...'}</p>
                  </div>
                  {responses.itinerary.data?.itinerary?.map((day, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-800">Day {day.day}: {day.title}</h4>
                      <p className="text-gray-600 mt-1">Places: {day.places?.join(', ')}</p>
                      <p className="text-gray-600">Activities: {day.activities?.join(', ')}</p>
                      <p className="text-green-600 font-medium">Budget: {day.budget}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Fill in the details and click "Generate Itinerary" to see your trip plan</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'guide' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chat Interface */}
            <div className="bg-white rounded-lg shadow-lg">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-green-600" />
                  AI Tourist Guide
                </h2>
                <p className="text-sm text-gray-600 mt-1">Ask questions or upload photos</p>
              </div>

              <div className="h-96 overflow-y-auto p-4 space-y-4">
                {chatMessages.length === 0 && (
                  <div className="text-center text-gray-500 py-8">
                    <Camera className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Upload a photo or ask about places in Jharkhand</p>
                  </div>
                )}
                
                {chatMessages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      msg.sender === 'user' 
                        ? 'bg-green-600 text-white' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {msg.image && (
                        <img src={msg.image} alt="Uploaded" className="w-full rounded mb-2" />
                      )}
                      <p className="text-sm">{msg.text}</p>
                      <p className="text-xs opacity-75 mt-1">{msg.timestamp}</p>
                      {msg.attractions && msg.attractions.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          {msg.attractions.map((attr, idx) => (
                            <div key={idx} className="text-xs">
                              <p className="font-semibold">{attr.name}</p>
                              <p>{attr.description}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-gray-200">
                {imagePreview && (
                  <div className="mb-3">
                    <img src={imagePreview} alt="Preview" className="w-20 h-20 object-cover rounded-lg" />
                    <button
                      onClick={() => {setImagePreview(''); setImageFile(null);}}
                      className="text-red-500 text-xs mt-1 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                )}
                
                <div className="flex gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 text-gray-500 hover:text-gray-700 border border-gray-300 rounded-lg"
                  >
                    <Camera className="w-5 h-5" />
                  </button>
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                    placeholder="Ask about places, upload photos..."
                    className="flex-1 p-2 border text-[#000000cd] border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                  <button
                    onClick={sendChatMessage}
                    disabled={loading || !chatInput.trim()}
                    className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg text-[Black] font-semibold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setChatInput("Show me waterfalls in Ranchi")}
                  className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="font-medium">Waterfalls in Ranchi</div>
                  <div className="text-sm text-gray-600">Find beautiful waterfalls near Ranchi</div>
                </button>
                
                <button
                  onClick={() => setChatInput("Best temples to visit in Jharkhand")}
                  className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="font-medium">Temple Tour</div>
                  <div className="text-sm text-gray-600">Discover spiritual places</div>
                </button>
                
                <button
                  onClick={() => setChatInput("Wildlife sanctuaries and national parks")}
                  className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="font-medium">Wildlife Safari</div>
                  <div className="text-sm text-gray-600">Explore nature and wildlife</div>
                </button>
                
                <button
                  onClick={() => setChatInput("Emergency hospitals near tourist spots")}
                  className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="font-medium">Emergency Info</div>
                  <div className="text-sm text-gray-600">Hospital and emergency contacts</div>
                </button>
              </div>

              {/* API Status */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-800 mb-2">API Status</h4>
                <div className="text-sm space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <span className='text-[#27252582]'>Django Backend: Not Connected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <span className='text-[#27252582]'>Express API: Not Connected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className='text-[#27252582]'>Vector DB: Not Setup</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Currently showing mock responses for testing
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-gray-800 text-white p-4 mt-8">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-sm">Jharkhand Tourism AI - Testing Interface</p>
          <p className="text-xs text-gray-400 mt-1">Ready to test your AI APIs</p>
        </div>
      </div>
    </div>
  );
};

export default TourismTestUI;