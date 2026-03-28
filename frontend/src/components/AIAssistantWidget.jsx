import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Command, Zap } from 'lucide-react';

const AIAssistantWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Fixer AI is online. I'm connected to your active repository workspace. How can I help?" }
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMsgs = [...messages, { role: 'user', text: input }];
    setMessages(newMsgs);
    setInput("");

    // Simulate AI response based on keywords
    setTimeout(() => {
      let aiResponse = "I am analyzing the logic flow. Based on your current repository context, this code architecture appears secure. Want me to generate a test case?";
      
      const lowerInput = input.toLowerCase();
      if (lowerInput.includes("explain")) {
        aiResponse = "This vulnerability occurs when untrusted input is processed without proper sanitization. In your case, parameters were being passed directly into the SQL query string, allowing attackers to inject malicious SQL commands to run unauthorized database operations.";
      } else if (lowerInput.includes("why is this bug dangerous")) {
        aiResponse = "This bug allows remote code execution (RCE) and massive data exfiltration. Attackers could theoretically dump your entire `users` table.";
      } else if (lowerInput.includes("prevent sql injection")) {
        aiResponse = "To prevent SQL Injection, always use Parameterized Queries (Prepared Statements) or an ORM like SQLAlchemy/Prisma instead of raw string concatenation. Examples: `cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,))`.";
      }

      setMessages([...newMsgs, { role: 'assistant', text: aiResponse }]);
    }, 1500);
  };

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.5)] border border-blue-400/30 transition-shadow hover:shadow-[0_0_30px_rgba(37,99,235,0.7)] ${isOpen ? 'hidden' : 'flex'}`}
      >
        <MessageSquare size={24} />
        <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-[#111827]"></span>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-6 right-6 z-50 w-[350px] sm:w-[400px] h-[500px] bg-[#111827] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="h-14 bg-[#0B0F19] border-b border-white/5 flex items-center justify-between px-4">
               <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                    <Command size={16} />
                 </div>
                 <div>
                    <h3 className="text-sm font-bold text-white font-[Space_Grotesk]">Fixer AI Assistant</h3>
                    <p className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 uppercase tracking-widest font-bold">
                       <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Online
                    </p>
                 </div>
               </div>
               <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors">
                 <X size={18} />
               </button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-[#0B0F19]/50 bg-blend-soft-light relative">
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-blue-500/5 blur-[50px] rounded-full pointer-events-none"></div>
               
               {messages.map((msg, idx) => (
                 <motion.div 
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   key={idx} 
                   className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} relative z-10`}
                 >
                   <div className={`max-w-[85%] rounded-2xl p-3 text-sm font-medium leading-relaxed shadow-sm
                     ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-[#1E293B] text-slate-200 border border-white/5 rounded-bl-sm'}`}
                   >
                       {/* Extremely simple markdown parser for bold codes */}
                       {msg.text.split('`').map((chunk, cIdx) => cIdx % 2 === 1 ? <code key={cIdx} className="bg-black/30 rounded px-1.5 py-0.5 font-mono text-xs">{chunk}</code> : chunk)}
                   </div>
                 </motion.div>
               ))}
               <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 bg-[#0B0F19] border-t border-white/5">
               <form onSubmit={handleSend} className="relative flex items-center gap-2">
                 <input 
                   type="text" 
                   value={input}
                   onChange={e => setInput(e.target.value)}
                   placeholder="Ask about vulnerabilities..."
                   className="flex-1 bg-[#111827] border border-white/10 rounded-xl pl-4 pr-10 py-2.5 text-sm focus:ring-1 focus:ring-blue-500 text-slate-200 outline-none transition-all placeholder-slate-500"
                 />
                 <button 
                   type="submit" 
                   disabled={!input.trim()}
                   className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-[0_0_10px_rgba(37,99,235,0.2)]"
                 >
                   <Send size={16} />
                 </button>
               </form>
            </div>
            
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIAssistantWidget;
