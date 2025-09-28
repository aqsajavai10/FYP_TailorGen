"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import { MessageCircle, Send, X, Minimize2, Maximize2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"

interface Message {
  id: number
  text: string
  isUser: boolean
  timestamp: Date
  isTyping?: boolean
}

const TAILORGEN_CONTEXT = `
You are a helpful customer support assistant for the fashion brand TailorGen.

Only answer questions based on the content provided below. Do not make up anything that is not in the text.

---
TailorGen Website Summary:
TailorGen is an e-commerce platform specializing in premium, customizable fashion products including tote bags, hoodies, and other apparel. Founded in 2020, TailorGen offers personalized fashion items with high-quality materials, sustainability, and customer satisfaction.

Customization Process:
Customers can customize products (like hoodies or tote bags) by entering keywords, writing a prompt, or uploading an image. Four AI-generated design variants are created. Users can refine prompts, select a final design, enhance its resolution, apply it to a product mockup, and generate a video preview before placing an order.

Pricing:
Products range from PKR 500 to PKR 6000. Both custom and pre-designed items are available.

Contact & Info:
- Email: support@tailorgen.com
- Phone: +1 (123) 456-7890
- Location: 123 Main St, New York, NY 10001
- Website includes Privacy Policy, Terms of Service, and Shipping Info

FAQs:
- Can I provide an image for customization? Yes.
- How many image variants are generated? Four.
- Can I edit my prompt? Yes.
- How to place an order? Customize, review, and order from the cart.
- Can I see a preview of the product? Yes, a mockup and video are provided.
- Does TailorGen ship internationally? See the Shipping Info section.
- What is your return policy? See the Terms of Service.
- What are your core values? Quality, Customization, Sustainability.
`;

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hi there! 👋 I'm your TailorGen assistant. How can I help you today?",
      isUser: false,
      timestamp: new Date(),
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Function to simulate typing animation
  const simulateTyping = async (text: string, messageId: number) => {
    let currentText = ''
    for (let i = 0; i < text.length; i++) {
      currentText += text[i]
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId
            ? { ...msg, text: currentText }
            : msg
        )
      )
      await new Promise((resolve) => setTimeout(resolve, 30)) // Adjust typing speed here (ms per character)
    }
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? { ...msg, isTyping: false }
          : msg
      )
    )
  }

  // Get AI response using OpenAI API
  const getAIResponse = async (userMessage: string): Promise<string> => {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: TAILORGEN_CONTEXT
            },
            {
              role: 'user',
              content: userMessage
            }
          ]
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('API Error:', errorData);
        throw new Error(errorData.error || 'Failed to get AI response');
      }

      const data = await response.json();
      return data.message;
    } catch (error) {
      console.error('Error getting AI response:', error);
      if (error instanceof Error) {
        return `Error: ${error.message}. Please try again later or contact our support team at support@tailorgen.com.`;
      }
      return "I apologize, but I'm having trouble connecting to our AI service. Please try again later or contact our support team at support@tailorgen.com.";
    }
  }

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now(),
      text: inputValue,
      isUser: true,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMessage])
    setInputValue("")

    try {
      // Add a temporary typing message
      const typingMessageId = Date.now() + 1
      setMessages((prev) => [
        ...prev,
        {
          id: typingMessageId,
          text: "", // Start with empty text for typing effect
          isUser: false,
          timestamp: new Date(),
          isTyping: true,
        },
      ])

      const response = await getAIResponse(inputValue)
      
      // Simulate typing animation for the AI response
      await simulateTyping(response, typingMessageId)

    } catch (error) {
      console.error("Error getting AI response:", error)
      // If an error occurs, ensure the typing indicator is removed
      setMessages((prev) =>
        prev.map((msg) =>
          msg.isTyping ? { ...msg, isTyping: false, text: "Error: Could not retrieve response." } : msg
        )
      )
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  return (
    <>
      {/* Animated Chat Button */}
      <motion.div
        className={`fixed z-50 ${isOpen ? "hidden" : "block"} bottom-6 right-6`}
        animate={{ y: [0, -10, 0] }}
        transition={{
          duration: 2,
          repeat: Number.POSITIVE_INFINITY,
          repeatType: "loop",
          ease: "easeInOut",
        }}
      >
        <Button
          onClick={() => {
            setIsOpen(true)
            setIsMinimized(false)
          }}
          className="w-16 h-16 rounded-full bg-amber-800 hover:bg-amber-700 text-white shadow-xl p-0 flex items-center justify-center border-2 border-amber-600/30"
          style={{ boxShadow: "0 0 20px rgba(146, 64, 14, 0.5)" }}
          aria-label="Chat with us"
        >
          <MessageCircle size={24} />
        </Button>
      </motion.div>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={
              isMinimized
                ? { opacity: 1, y: 0, scale: 0.95, height: "60px" }
                : { opacity: 1, y: 0, scale: 1, height: "auto" }
            }
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed z-50 bottom-6 right-6 w-[calc(100%-48px)] max-w-[380px] bg-background border border-border rounded-xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-amber-800 text-white p-4 flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mr-3">
                  <Image src="/tailorgen-logo.png" alt="TailorGen" width={24} height={24} className="invert" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">TailorGen Assistant</h3>
                  <p className="text-xs text-amber-100">Online</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-white hover:bg-white/20"
                  onClick={() => setIsMinimized(!isMinimized)}
                >
                  {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-white hover:bg-white/20"
                  onClick={() => setIsOpen(false)}
                >
                  <X size={16} />
                </Button>
              </div>
            </div>

            {/* Messages */}
            {!isMinimized && (
              <div className="h-80 overflow-y-auto p-4 bg-background">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div key={message.id} className={`flex ${message.isUser ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[80%] rounded-lg p-3 ${
                          message.isUser
                            ? "bg-amber-800 text-white rounded-br-none"
                            : "bg-muted text-foreground rounded-bl-none"
                        }`}
                      >
                        <p className="text-sm">
                          {message.isTyping ? (
                            <div className="flex space-x-1">
                              <div
                                className="w-2 h-2 rounded-full bg-amber-800 animate-bounce"
                                style={{ animationDelay: "0ms" }}
                              ></div>
                              <div
                                className="w-2 h-2 rounded-full bg-amber-800 animate-bounce"
                                style={{ animationDelay: "150ms" }}
                              ></div>
                              <div
                                className="w-2 h-2 rounded-full bg-amber-800 animate-bounce"
                                style={{ animationDelay: "300ms" }}
                              ></div>
                            </div>
                          ) : (
                            message.text
                          )}
                        </p>
                        <p className="text-xs opacity-70 mt-1">
                          {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  ))}
                  {isMinimized && (
                    <div className="flex space-x-1 pl-3">
                      <div
                        className="w-2 h-2 rounded-full bg-amber-800 animate-bounce"
                        style={{ animationDelay: "0ms" }}
                      ></div>
                      <div
                        className="w-2 h-2 rounded-full bg-amber-800 animate-bounce"
                        style={{ animationDelay: "150ms" }}
                      ></div>
                      <div
                        className="w-2 h-2 rounded-full bg-amber-800 animate-bounce"
                        style={{ animationDelay: "300ms" }}
                      ></div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </div>
            )}

            {/* Input */}
            {!isMinimized && (
              <div className="p-4 border-t border-border bg-background">
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Type your message..."
                    className="flex-1 bg-muted border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-800"
                  />
                  <Button
                    onClick={handleSendMessage}
                    className="bg-amber-800 hover:bg-amber-700 text-white"
                    disabled={!inputValue.trim()}
                  >
                    <Send size={16} />
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
