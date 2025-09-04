import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Bot, 
  Brain, 
  Lightbulb, 
  Utensils, 
  MessageCircle, 
  Zap,
  TrendingUp,
  Award,
  Users,
  Calendar,
  MapPin,
  Mic,
  QrCode,
  Eye,
  Palette,
  Globe,
  Wifi,
  Smartphone
} from 'lucide-react';

interface ChatMessage {
  id: string;
  message: string;
  isBot: boolean;
  timestamp: Date;
}

export function AIChatbot() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      message: 'Hello! I\'m your AI hostel assistant. How can I help you today?',
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');

  const handleSendMessage = () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      message: input,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);

    // Simulate AI response
    setTimeout(() => {
      const botResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        message: generateAIResponse(input),
        isBot: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botResponse]);
    }, 1000);

    setInput('');
  };

  const generateAIResponse = (query: string): string => {
    const responses = {
      'room': 'Based on your preferences, I recommend Room 205. It has great natural light, quiet environment, and is close to the study area.',
      'mess': 'Today\'s special is Paneer Butter Masala with Naan. The mess timing is 7-9 AM, 12-2 PM, and 7-9 PM.',
      'complaint': 'I can help you submit a complaint. What issue would you like to report? I\'ll guide you through the process.',
      'payment': 'Your next payment of ₹8,500 is due on 15th March. Would you like me to show you payment options?',
      'laundry': 'Laundry service is available Monday to Friday. You can book a slot through the services section.',
      'wifi': 'WiFi password for this month is "Hostel2024". Speed issues? I can create a maintenance request for you.'
    };

    const lowerQuery = query.toLowerCase();
    for (const [key, response] of Object.entries(responses)) {
      if (lowerQuery.includes(key)) {
        return response;
      }
    }

    return 'I understand your query. Let me connect you with the right department or would you like me to help you navigate to the relevant section?';
  };

  return (
    <Card className="h-96">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Bot className="h-5 w-5 text-blue-500" />
          <span>AI Assistant</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col h-80">
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-xs p-3 rounded-lg ${
                msg.isBot 
                  ? 'bg-gray-100 text-gray-800' 
                  : 'bg-blue-500 text-white'
              }`}>
                <p className="text-sm">{msg.message}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="flex space-x-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything..."
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          />
          <Button onClick={handleSendMessage} size="sm">
            <MessageCircle className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function SmartRecommendations() {
  const [recommendations, setRecommendations] = useState([
    {
      type: 'Room',
      title: 'Perfect Room Match',
      description: 'Room 304 - Matches your quiet study preference',
      confidence: 95,
      icon: <MapPin className="h-4 w-4" />
    },
    {
      type: 'Mess',
      title: 'Today\'s Recommendation',
      description: 'South Indian Thali - Based on your dietary preferences',
      confidence: 88,
      icon: <Utensils className="h-4 w-4" />
    },
    {
      type: 'Maintenance',
      title: 'Predictive Alert',
      description: 'AC filter replacement due in 3 days',
      confidence: 92,
      icon: <Zap className="h-4 w-4" />
    }
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Brain className="h-5 w-5 text-purple-500" />
          <span>AI Recommendations</span>
        </CardTitle>
        <CardDescription>Personalized suggestions powered by AI</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {recommendations.map((rec, index) => (
          <div key={index} className="flex items-center space-x-4 p-3 border rounded-lg">
            <div className="text-blue-500">{rec.icon}</div>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <Badge variant="outline">{rec.type}</Badge>
                <span className="text-sm font-medium">{rec.title}</span>
              </div>
              <p className="text-sm text-gray-600">{rec.description}</p>
              <div className="flex items-center space-x-2 mt-2">
                <Progress value={rec.confidence} className="w-20 h-2" />
                <span className="text-xs text-gray-500">{rec.confidence}% match</span>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function VoiceCommands() {
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState('');

  const toggleListening = () => {
    setIsListening(!isListening);
    if (!isListening) {
      // Simulate voice recognition
      setTimeout(() => {
        setLastCommand('Submit complaint about WiFi');
        setIsListening(false);
      }, 3000);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Mic className="h-5 w-5 text-green-500" />
          <span>Voice Commands</span>
        </CardTitle>
        <CardDescription>Control the system with your voice</CardDescription>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <Button
          onClick={toggleListening}
          variant={isListening ? "destructive" : "default"}
          className="w-full"
        >
          {isListening ? 'Stop Listening' : 'Start Voice Command'}
        </Button>
        {isListening && (
          <div className="flex items-center justify-center space-x-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600">Listening...</span>
          </div>
        )}
        {lastCommand && (
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium">Last Command:</p>
            <p className="text-sm text-gray-600">"{lastCommand}"</p>
          </div>
        )}
        <div className="text-xs text-gray-500">
          Try: "Book mess", "Submit complaint", "Check payments"
        </div>
      </CardContent>
    </Card>
  );
}

export function QRServices() {
  const services = [
    { name: 'Digital Menu', description: 'Scan to view today\'s menu', icon: <Utensils className="h-8 w-8" /> },
    { name: 'Room Service', description: 'Quick service requests', icon: <Users className="h-8 w-8" /> },
    { name: 'Complaint Box', description: 'Fast complaint submission', icon: <MessageCircle className="h-8 w-8" /> },
    { name: 'Event Info', description: 'Hostel events and activities', icon: <Calendar className="h-8 w-8" /> }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <QrCode className="h-5 w-5 text-indigo-500" />
          <span>QR Services</span>
        </CardTitle>
        <CardDescription>Quick access with QR codes</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {services.map((service, index) => (
            <div key={index} className="text-center p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
              <div className="text-blue-500 mb-2 flex justify-center">{service.icon}</div>
              <h3 className="font-medium text-sm">{service.name}</h3>
              <p className="text-xs text-gray-600 mt-1">{service.description}</p>
              <div className="mt-3 w-16 h-16 bg-gray-200 rounded mx-auto flex items-center justify-center">
                <QrCode className="h-8 w-8 text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}