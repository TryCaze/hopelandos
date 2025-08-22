"use client";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";

interface Message {
  id: number;
  sender: string;
  avatar: string;
  content: string;
  time: string;
  isOwn: boolean;
}

interface Chat {
  id: number;
  name: string;
  avatar: string;
  messages: Message[];
}

export default function ChatApp() {
  // Load chats from localStorage or use default
  const [chats, setChats] = useState<Chat[]>(() => {
    if (typeof window !== 'undefined') {
      const savedChats = localStorage.getItem('nvite-chats');
      return savedChats ? JSON.parse(savedChats) : [
        {
          id: 1,
          name: "anes",
          avatar: "/images/avatars/anus.jpeg",
          messages: [
            {
              id: 1,
              sender: "APCHU",
              avatar: "/images/avatars/anus.jpeg",
              content: "Hi guys, did you listen to the new Miku song Llevan Polka? it's so good XD. Living in 2007 is so cool, the internet is awesome (⁠ ⁠/⁠^⁠ω⁠^⁠)⁠/⁠♪⁠♪",
              time: "2:14 PM",
              isOwn: false,
            },
            {
              id: 2,
              sender: "You",
              avatar: "/images/avatars/ngs.jpeg",
              content: ":3",
              time: "2:15 PM",
              isOwn: true,
            },
          ],
        },
      ];
    }
    return [];
  });

  const [activeChatId, setActiveChatId] = useState(1);
  const [newMessage, setNewMessage] = useState("");
  const [showNewChatForm, setShowNewChatForm] = useState(false);
  const [newChatName, setNewChatName] = useState("");
  const [newChatMessage, setNewChatMessage] = useState("");
  const [newChatAvatar, setNewChatAvatar] = useState("/images/avatars/ngs.jpeg");
  
  // Sound references
  const messageSoundRef = useRef<HTMLAudioElement>(null);
  const chatChangeSoundRef = useRef<HTMLAudioElement>(null);
  const buttonSoundRef = useRef<HTMLAudioElement>(null);

  // Preload sounds
  useEffect(() => {
    // Create audio elements
    const messageSound = new Audio("/sounds/message-sound.mp3");
    const chatChangeSound = new Audio("/sounds/chat-change-sound.mp3");
    const buttonSound = new Audio("/sounds/button-sound.mp3");
    
    // Preload the sounds
    messageSound.load();
    chatChangeSound.load();
    buttonSound.load();
    
    // Assign to refs
    if (messageSoundRef.current === null) {
      messageSoundRef.current = messageSound;
    }
    if (chatChangeSoundRef.current === null) {
      chatChangeSoundRef.current = chatChangeSound;
    }
    if (buttonSoundRef.current === null) {
      buttonSoundRef.current = buttonSound;
    }
  }, []);

  // Save chats to localStorage whenever they change
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('nvite-chats', JSON.stringify(chats));
    }
  }, [chats]);

  const activeChat = chats.find((c) => c.id === activeChatId);

  const playSound = (sound: HTMLAudioElement | null) => {
    if (sound) {
      sound.currentTime = 0;
      sound.play().catch(e => console.log("Audio play failed:", e));
    }
  };

  const handleSend = () => {
    if (newMessage.trim() && activeChat) {
      playSound(messageSoundRef.current);
      
      const updatedChats = chats.map((chat) =>
        chat.id === activeChatId
          ? {
              ...chat,
              messages: [
                ...chat.messages,
                {
                  id: chat.messages.length + 1,
                  sender: "You",
                  avatar: "/images/avatars/ngs.jpeg",
                  content: newMessage,
                  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  isOwn: true,
                },
              ],
            }
          : chat
      );
      setChats(updatedChats);
      
      // Check for easter egg - don't clear the message yet
      checkForEasterEgg(newMessage);
      
      // Only clear the message if it's not an easter egg trigger
      const easterEggUsers = ["bill gates", "windows xp", "clippy", "msn"];
      const currentChat = chats.find(c => c.id === activeChatId);
      const isEasterEgg = currentChat && easterEggUsers.some(user => 
        currentChat.name.toLowerCase().includes(user)) && newMessage.toLowerCase().includes("hi");
      
      if (!isEasterEgg) {
        setNewMessage("");
      }
    }
  };

  const checkForEasterEgg = (message: string) => {
    if (message.toLowerCase().includes("hi") && activeChat) {
      const easterEggUsers = ["bill gates", "windows xp", "clippy", "msn"];
      const currentChat = chats.find(c => c.id === activeChatId);
      
      if (currentChat && easterEggUsers.some(user => 
          currentChat.name.toLowerCase().includes(user))) {
        
        // Add a delay to simulate response time
        setTimeout(() => {
          let response = "";
          
          if (currentChat.name.toLowerCase().includes("bill gates")) {
            response = "Hello! Remember to use genuine Windows software! 🪟";
          } else if (currentChat.name.toLowerCase().includes("windows xp")) {
            response = "Welcome! The blissful hills are waiting for you! 🌄";
          } else if (currentChat.name.toLowerCase().includes("clippy")) {
            response = "It looks like you're trying to chat! Can I help? 📎";
          } else if (currentChat.name.toLowerCase().includes("msn")) {
            response = "*click* *click* *beep* *boop* *dial-up sounds* 🔈";
          }
          
          const updatedChats = chats.map((chat) =>
            chat.id === activeChatId
              ? {
                  ...chat,
                  messages: [
                    ...chat.messages,
                    {
                      id: chat.messages.length + 1,
                      sender: chat.name,
                      avatar: chat.avatar,
                      content: response,
                      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                      isOwn: false,
                    },
                  ],
                }
              : chat
          );
          setChats(updatedChats);
          playSound(messageSoundRef.current);
          
          // Now clear the message after the easter egg response is sent
          setNewMessage("");
        }, 1000);
      } else {
        // Not an easter egg, clear the message immediately
        setNewMessage("");
      }
    } else {
      // Message doesn't contain "hi", clear it immediately
      setNewMessage("");
    }
  };

  const handleCreateNewChat = () => {
    if (newChatName.trim() && newChatMessage.trim()) {
      playSound(buttonSoundRef.current);
      
      const newId = chats.length > 0 ? Math.max(...chats.map(c => c.id)) + 1 : 1;
      const newChat: Chat = {
        id: newId,
        name: newChatName,
        avatar: newChatAvatar,
        messages: [
          // First message is from the user, not the friend
          {
            id: 1,
            sender: "You",
            avatar: "/images/avatars/ngs.jpeg",
            content: newChatMessage,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isOwn: true,
          },
        ],
      };
      
      setChats([...chats, newChat]);
      setActiveChatId(newId);
      setShowNewChatForm(false);
      setNewChatName("");
      setNewChatMessage("");
      setNewChatAvatar("/images/avatars/ngs.jpeg");
    }
  };

  const handleChatChange = (chatId: number) => {
    playSound(chatChangeSoundRef.current);
    setActiveChatId(chatId);
  };

  const avatarOptions = [
    "/images/hatsune.jpg",
    "/images/avatars/anus.jpeg",
    "/images/avatars/bocchi.jpeg",
    "/images/avatars/lain.jpg"
  ];

  return (
    <div className="h-full flex bg-[#fff4f9]">
      {/* Sidebar: Chat list with scrollbar */}
      <div className="w-48 border-r-2 border-[#b41c5f] bg-gradient-to-b from-[#ff8fc1] to-[#ff66a9] p-2 flex flex-col">
        <h2 className="font-bold text-[#500a29] mb-2">Chats</h2>

        {/* New Chat Button */}
        <button
          onClick={() => {
            playSound(buttonSoundRef.current);
            setShowNewChatForm(true);
          }}
          className="w-full p-2 mb-2 rounded-lg bg-[#ffe0ef] border-2 border-[#ff3d92] text-[#821344] font-bold text-sm hover:bg-[#ffb8d8] active:translate-y-[2px] active:shadow-[0_2px_0_#ff3d92]"
        >
          + New Chat
        </button>

        {/* Existing Chats with scrollbar */}
        <div className="flex-1 overflow-y-auto pr-1">
          {chats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => handleChatChange(chat.id)}
              className={`w-full flex items-center space-x-2 p-2 rounded-lg text-left mb-1 ${
                activeChatId === chat.id
                  ? "bg-[#ffe0ef] border-2 border-[#ff3d92]"
                  : "hover:bg-[#ffb8d8]"
              }`}
            >
              <Image
                src={chat.avatar}
                alt={chat.name}
                width={28}
                height={28}
                className="rounded-full border border-[#ff3d92]"
              />
              <span className="text-sm text-[#500a29] font-medium truncate">
                {chat.name}
              </span>
            </button>
          ))}
        </div>
      </div>
      
      {/* Main Chat Window or New Chat Form */}
      {showNewChatForm ? (
        <div className="flex-1 flex flex-col items-center justify-center bg-[#fff4f9] p-4">
          <div className="bg-white p-6 rounded-xl border-2 border-[#b41c5f] w-full max-w-md">
            <h2 className="text-xl font-bold text-[#500a29] mb-4">Create New Chat</h2>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#821344] mb-1">
                Friend's Name
              </label>
              <input
                type="text"
                value={newChatName}
                onChange={(e) => setNewChatName(e.target.value)}
                placeholder="Enter username"
                className="w-full p-2 border-2 border-[#b41c5f] rounded-lg text-gray-600"
              />
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#821344] mb-1">
                Your First Message
              </label>
              <textarea
                value={newChatMessage}
                onChange={(e) => setNewChatMessage(e.target.value)}
                placeholder="What will you say to them?"
                className="w-full p-2 border-2 border-[#b41c5f] rounded-lg resize-none text-gray-600"
                rows={3}
              />
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#821344] mb-1">
                Select Avatar
              </label>
              <div className="flex space-x-2">
                {avatarOptions.map((avatar, index) => (
                  <button
                    key={index}
                    onClick={() => setNewChatAvatar(avatar)}
                    className={`p-1 rounded-full border-2 ${
                      newChatAvatar === avatar 
                        ? "border-[#ff3d92]" 
                        : "border-transparent"
                    }`}
                  >
                    <Image
                      src={avatar}
                      alt={`Avatar ${index + 1}`}
                      width={36}
                      height={36}
                      className="rounded-full"
                    />
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={handleCreateNewChat}
                disabled={!newChatName.trim() || !newChatMessage.trim()}
                className="flex-1 p-2 bg-[#ffed5c] border-2 border-[#806e00] rounded-lg text-[#4d4300] font-bold disabled:opacity-50"
              >
                Create Chat
              </button>
              <button
                onClick={() => {
                  playSound(buttonSoundRef.current);
                  setShowNewChatForm(false);
                }}
                className="flex-1 p-2 bg-[#ffe0ef] border-2 border-[#ff3d92] rounded-lg text-[#821344] font-bold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          {/* Header */}
          {activeChat && (
            <div className="p-3 border-b-2 border-[#b41c5f] bg-gradient-to-b from-[#ff8fc1] to-[#ff66a9] flex items-center space-x-2">
              <Image
                src={activeChat.avatar}
                alt={activeChat.name}
                width={24}
                height={24}
                className="rounded-full"
              />
              <h1 className="text-lg font-bold text-[#500a29]">{activeChat.name}</h1>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {activeChat?.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start space-x-2 ${
                  msg.isOwn ? "justify-end" : "justify-start"
                }`}
              >
                {!msg.isOwn && (
                  <Image
                    src={msg.avatar || "/images/avatars/ngs.jpeg"}
                    alt={msg.sender || "user"}
                    width={32}
                    height={32}
                    className="rounded-full border-2 border-[#ff3d92] bg-[#ffe0ef]"
                  />
                )}
                <div
                  className={`max-w-[70%] rounded-xl px-3 py-2 shadow-md ${
                    msg.isOwn
                      ? "bg-[#d9f8ec] border-2 border-[#64ddb1] text-[#134c39]"
                      : "bg-[#ffe0ef] border-2 border-[#ff66a9] text-[#821344]"
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                  <span className="block text-[10px] mt-1 opacity-70">
                    {msg.time}
                  </span>
                </div>
                {msg.isOwn && (
                  <Image
                    src={msg.avatar || "/images/avatars/ngs.jpeg"}
                    alt={msg.sender || "user"}
                    width={32}
                    height={32}
                    className="rounded-full border-2 border-[#23936a] bg-[#b5f0da]"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="p-4 border-t-2 border-[#b41c5f] bg-gradient-to-b from-[#ff8fc1] to-[#ff66a9] flex items-center space-x-2">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Type your message…"
              className="flex-1 p-2 border-2 border-[#b41c5f] rounded-lg bg-white resize-none text-gray-700"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={!newMessage.trim()}
              className="p-4 bg-[#ffed5c] border-2 border-[#806e00] rounded-lg text-[#4d4300] font-bold active:translate-y-[2px] active:shadow-[0_2px_0_#806e00] disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
}