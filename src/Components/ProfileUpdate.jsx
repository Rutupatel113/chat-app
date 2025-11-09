import React, { useEffect, useState } from "react";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { getFirestore, collection, getDocs } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { app } from "../firebase";
import assets from "../assets/assets";

const db = getFirestore(app);
const auth = getAuth(app);

const ProfileUpdate = () => {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    const fetchUsers = async () => {
      const snapshot = await getDocs(collection(db, "users"));

      const otherUsers = snapshot.docs
        .map(doc => doc.data())
        .filter(user => user.uid !== currentUser.uid);

      setUsers(otherUsers);
    };

    fetchUsers();
  }, [currentUser]);

  return (
    <div className="p-10 flex justify-center">
      {/* <h1 className="text-2xl font-bold mb-4">All Users</h1> */}
      {users.length === 0 ? (
        <p>No users found</p>
      ) : (
        
        <ul>
            <h1 className="text-2xl text-center font-bold mb-4">All Users</h1>
          {users.map(user => (
            <li
              key={user.uid}
              className="mb-2 cursor-pointer border py-3 px-10"
              onClick={() => navigate("/chats", { state: { user } })} 
            >
              <strong>{user.username}</strong> 
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ProfileUpdate;
