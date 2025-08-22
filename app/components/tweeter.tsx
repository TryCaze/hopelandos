"use client";
import { useState, useEffect } from "react";
import Image from "next/image";

interface Tweet {
  id: number;
  username: string;
  handle: string;
  content: string;
  time: string;
  likes: number;
  retweets: number;
  avatar: string;
  liked?: boolean;
  isUserTweet?: boolean;
}

// Initial tweets that will always appear
const initialTweets: Tweet[] = [
  {
    id: 1,
    username: "Wireframe_flop",
    handle: "@axolmao90",
    content: "tell me why i like some random ass horse girl game",
    time: "2h ago",
    likes: 24,
    retweets: 5,
    avatar: "/images/avatars/axolmao90.png",
    liked: false,
    isUserTweet: false
  },
  {
    id: 2,
    username: "anes",
    handle: "@kazumakiryu",
    content: "haruka... fortnite tomato... haruka... haru.. haruhhh... sayonara, fortnite burger...",
    time: "4h ago",
    likes: 42,
    retweets: 12,
    avatar: "/images/avatars/kazumakiryu.png",
    liked: true,
    isUserTweet: false
  },
];

export default function TweeterApp() {
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [newTweet, setNewTweet] = useState("");

  // Load user tweets from localStorage on initial render
  useEffect(() => {
    const savedUserTweets = localStorage.getItem("userTweets");
    if (savedUserTweets) {
      try {
        const userTweets = JSON.parse(savedUserTweets);
        // Combine initial tweets with user tweets
        setTweets([...userTweets, ...initialTweets]);
      } catch (error) {
        console.error("Error parsing saved tweets:", error);
        setTweets([...initialTweets]);
      }
    } else {
      setTweets([...initialTweets]);
    }
  }, []);

  // Save user tweets to localStorage whenever they change
  useEffect(() => {
    const userTweets = tweets.filter(tweet => tweet.isUserTweet);
    try {
      localStorage.setItem("userTweets", JSON.stringify(userTweets));
    } catch (error) {
      console.error("Error saving tweets to localStorage:", error);
    }
  }, [tweets]);

  const handlePostTweet = () => {
    if (newTweet.trim()) {
      const tweet: Tweet = {
        id: Date.now(), // Use timestamp for unique ID
        username: "You",
        handle: "@current_user",
        content: newTweet,
        time: "Just now",
        likes: 0,
        retweets: 0,
        avatar: "/images/png/msn3-3.png",
        liked: false,
        isUserTweet: true // Mark as user tweet
      };
      setTweets([tweet, ...tweets]);
      setNewTweet("");
    }
  };

  const handleLike = (id: number) => {
    setTweets(tweets.map(tweet => {
      if (tweet.id === id) {
        // Toggle like status and adjust like count
        const wasLiked = tweet.liked;
        return { 
          ...tweet, 
          liked: !wasLiked,
          likes: wasLiked ? tweet.likes - 1 : tweet.likes + 1
        };
      }
      return tweet;
    }));
  };

  return (
    <div className="h-full flex flex-col bg-[#b5f0da]">
      {/* Header */}
      <div className="p-3 border-b-2 border-[#23936a] bg-gradient-to-b from-[#64ddb1] to-[#3cd29a]">
        <h1 className="text-xl font-bold text-[#134c39]">Tweeter</h1>
        <p className="text-sm text-[#1c7051]">Blogging since 2078</p>
      </div>

      {/* Compose Tweet */}
      <div className="p-3 border-b-2 border-[#23936a] bg-[#d9f8ec]">
        <div className="flex items-start space-x-2">
          <div className="w-10 h-10 rounded-full bg-[#ffed5c] border-2 border-[#806e00] flex items-center justify-center">
            <span className="text-xs font-bold text-[#4d4300]">U</span>
          </div>
          <div className="flex-1">
            <textarea
              value={newTweet}
              onChange={(e) => setNewTweet(e.target.value)}
              placeholder="What's happening?"
              className="w-full p-2 border-2 border-[#23936a] rounded-lg bg-white resize-none text-gray-600"
              rows={3}
              maxLength={140}
            />
            <div className="flex justify-between items-center mt-2">
              <span className={`text-xs ${newTweet.length > 130 ? 'text-[#ff3d92]' : 'text-[#134c39]'}`}>
                {140 - newTweet.length} chars left
              </span>
              <button
                onClick={handlePostTweet}
                disabled={!newTweet.trim()}
                className="px-4 py-1 bg-[#ffed5c] border-2 border-[#806e00] rounded-lg text-[#4d4300] font-bold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Tweet
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tweet Feed */}
      <div className="flex-1 overflow-y-auto">
        {tweets.map((tweet) => (
          <div key={tweet.id} className="p-3 border-b-2 border-[#8ee7c7] bg-white">
            <div className="flex space-x-3">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#ffe0ef] to-[#ffb8d8] border-2 border-[#ff66a9] flex items-center justify-center">
                  <span className="text-lg font-bold text-[#821344]">
                    <Image src={tweet.avatar} alt={tweet.handle} width={32} height={32} className="rounded-full" />
                  </span>
                </div>
              </div>
              
              {/* Tweet Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline space-x-2">
                  <h3 className="font-bold text-[#134c39] truncate">{tweet.username}</h3>
                  <span className="text-[#1c7051] text-sm truncate">{tweet.handle}</span>
                  <span className="text-[#806e00] text-xs">· {tweet.time}</span>
                </div>
                
                <p className="mt-1 text-[#134c39]">{tweet.content}</p>
                
                {/* Tweet Actions */}
                <div className="mt-3 flex space-x-6">
                  <button 
                    className={`flex items-center space-x-1 ${tweet.liked ? 'text-[#ff3d92]' : 'text-[#134c39]'} hover:text-[#ff3d92]`}
                    onClick={() => handleLike(tweet.id)}
                  >
                    <div className={`w-5 h-5 rounded-full ${tweet.liked ? 'bg-[#ffb8d8]' : 'bg-[#ffe0ef]'} border border-[#ff66a9] flex items-center justify-center`}>
                      <span className="text-xs">♥</span>
                    </div>
                    <span className="text-xs">{tweet.likes}</span>
                  </button>
                  
                  <button className="flex items-center space-x-1 text-[#134c39] hover:text-[#3cd29a]">
                    <div className="w-5 h-5 rounded-full bg-[#d9f8ec] border border-[#23936a] flex items-center justify-center">
                      <span className="text-xs">↻</span>
                    </div>
                    <span className="text-xs">{tweet.retweets}</span>
                  </button>
                  
                  <button className="flex items-center space-x-1 text-[#134c39] hover:text-[#ffed5c]">
                    <div className="w-5 h-5 rounded-full bg-[#fff38f] border border-[#806e00] flex items-center justify-center">
                      <span className="text-xs">★</span>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 bg-gradient-to-b from-[#64ddb1] to-[#3cd29a] border-t-2 border-[#23936a] text-center">
        <p className="text-[#134c39]">Tweeter for HopelandOS · © 2090</p>
      </div>
    </div>
  );
}