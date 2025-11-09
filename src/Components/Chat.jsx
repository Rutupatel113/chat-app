import React, { useState, useEffect, useRef } from "react";
import { MdOutlineFilterList } from "react-icons/md";
import { CiVideoOn } from "react-icons/ci";
import { MdOutlineChatBubbleOutline } from "react-icons/md";
import { FaUser } from "react-icons/fa";
import { IoCall, IoSend } from "react-icons/io5";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { getFirestore, collection, getDocs } from "firebase/firestore";
import {
  getDatabase,
  ref,
  push,
  onValue,
  orderByChild,
  query,
} from "firebase/database";
import { app } from "../firebase";

const auth = getAuth(app);
const firestore = getFirestore(app);
const rtdb = getDatabase(app);

const Chat = () => {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newMsg, setNewMsg] = useState("");
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  // ✅ 1. Get current user
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) setCurrentUser(user);
    });
    return () => unsub();
  }, []);

  // ✅ 2. Fetch users from Firestore
  useEffect(() => {
    if (!currentUser) return;
    const fetchUsers = async () => {
      const snap = await getDocs(collection(firestore, "users"));
      const allUsers = snap.docs
        .map((doc) => doc.data())
        .filter((u) => u.uid !== currentUser.uid);
      setUsers(allUsers);
    };
    fetchUsers();
  }, [currentUser]);

  // ✅ 3. Load chat messages (Realtime)
  useEffect(() => {
    if (!selectedUser || !currentUser) return;

    // chatRoomId same for both users (to avoid duplicate chats)
    const chatRoomId =
      currentUser.uid < selectedUser.uid
        ? `${currentUser.uid}_${selectedUser.uid}`
        : `${selectedUser.uid}_${currentUser.uid}`;

    const chatRef = query(
      ref(rtdb, `chats/${chatRoomId}`),
      orderByChild("timestamp")
    );
    const unsubscribe = onValue(chatRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setMessages(Object.values(data));
      } else {
        setMessages([]);
      }
    });

    return () => unsubscribe();
  }, [selectedUser, currentUser]);

  // ✅ 4. Send Message
  const sendMessage = async () => {
    if (!newMsg.trim() || !selectedUser) return;

    const chatRoomId =
      currentUser.uid < selectedUser.uid
        ? `${currentUser.uid}_${selectedUser.uid}`
        : `${selectedUser.uid}_${currentUser.uid}`;

    const chatRef = ref(rtdb, `chats/${chatRoomId}`);
    const message = {
      text: newMsg,
      senderId: currentUser.uid,
      receiverId: selectedUser.uid,
      timestamp: Date.now(),
    };

    await push(chatRef, message);
    setNewMsg("");
  };

  // ✅ Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="min-h-screen bg-blue-900 text-white flex justify-center items-center">
      <div className="px-10 grid grid-cols-3 gap-10 pb-5 w-[70%] bg-white text-black rounded-2xl shadow-2xl">
        {/* LEFT SIDEBAR */}
        <div className="col-span-1">
          <div className="flex justify-between mt-3 py-3">
            <h1 className="text-2xl font-bold">Chats</h1>
            <div className="flex mt-1 gap-2">
              <MdOutlineFilterList
                size={30}
                className="border rounded border-gray-500 px-1"
              />
              <CiVideoOn
                size={30}
                className="border rounded border-gray-500 px-1"
              />
              <MdOutlineChatBubbleOutline
                size={30}
                className="border rounded border-gray-500 px-1"
              />
            </div>
          </div>

          <input
            type="text"
            placeholder="Search chat..."
            className="w-full px-3 py-2 border border-gray-400 rounded-lg outline-none mt-3"
          />

          <div className="mt-5 flex flex-col gap-3 min-h-[420px] overflow-y-auto pr-2">
            {users.length === 0 ? (
              <p className="text-gray-500 text-sm">No users found</p>
            ) : (
              users.map((u) => (
                <div
                  key={u.uid}
                  className={`flex items-center gap-3 px-5 py-3 text-black rounded-2xl border cursor-pointer hover:bg-blue-100 ${
                    selectedUser?.uid === u.uid ? "bg-blue-200" : ""
                  }`}
                  onClick={() => setSelectedUser(u)}
                >
                  {u.photoURL ? (
                    <img
                      src={u.photoURL}
                      alt={u.fullName}
                      className="w-10 h-10 rounded-full object-cover border"
                    />
                  ) : (
                    <FaUser size={30} className="border p-1 rounded-full" />
                  )}
                  <p className="text-[15px] mt-1 font-semibold">{u.username}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT CHAT AREA */}
        <div className="col-span-2 flex flex-col h-[80vh] relative bg-white rounded-2xl">
          {selectedUser ? (
            <>
              {/* Header */}
              <div className="flex justify-between items-center py-3 border-b border-gray-400 px-5">
                <div className="flex gap-3 items-center">
                  {selectedUser.photoURL ? (
                    <img
                      src={selectedUser.photoURL}
                      alt={selectedUser.fullName}
                      className="w-12 h-12 rounded-full border object-cover"
                    />
                  ) : (
                    <FaUser
                      size={50}
                      color="gray"
                      className="px-2 rounded-full border"
                    />
                  )}
                  <h1 className="text-2xl font-bold">
                    {selectedUser.username}
                  </h1>
                </div>
                <div className="flex gap-2">
                  <IoCall
                    size={30}
                    className="border rounded border-gray-500 px-1"
                  />
                  <CiVideoOn
                    size={30}
                    className="border rounded border-gray-500 px-1"
                  />
                  <HiOutlineDotsVertical
                    size={30}
                    className="border rounded border-gray-500 px-1"
                  />
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 p-4 space-y-3 overflow-y-auto scrollbar-hide">
                {messages.length === 0 ? (
                  <p className="text-gray-400 text-center">
                    No messages yet...
                  </p>
                ) : (
                  messages.map((msg, index) => (
                    <div
                      key={index}
                      className={`flex ${
                        msg.senderId === currentUser?.uid
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`px-4 py-2 rounded-2xl max-w-[70%] ${
                          msg.senderId === currentUser?.uid
                            ? "bg-blue-500 text-white"
                            : "bg-gray-200 text-black"
                        }`}
                      >
                        <p>{msg.text}</p>
                        <p className="text-xs text-right opacity-60">
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-3 border-gray-400">
                <div className="flex items-center border border-gray-400 rounded-lg px-3 py-2">
                  <input
                    type="text"
                    placeholder="Enter your message here..."
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    className="w-full bg-transparent outline-none text-black placeholder-gray-400"
                  />
                  <IoSend
                    size={25}
                    className="ml-2 text-gray-300 cursor-pointer hover:text-gray-600"
                    onClick={sendMessage}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              Select a user to start chatting 💬
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
