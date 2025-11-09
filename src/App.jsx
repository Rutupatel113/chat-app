
import { Route, Routes } from 'react-router-dom'
import './App.css'

import Chat from './Components/Chat'
import ProfileUpdate from './Components/ProfileUpdate'
import Signup from './Components/Signup'
import Login from './Components/Login'

function App() {
  return (
    <>
        <Routes>
          <Route path='/' element={<Signup/>} />
          <Route path='/login' element={<Login/>}/>
          <Route path='/chats' element={<Chat/>} />
          <Route path='/profile' element={<ProfileUpdate/>} />
        </Routes>
    </>
  )
}

export default App
