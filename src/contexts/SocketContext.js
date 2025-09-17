import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      // 创建socket连接
      const newSocket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:3001', {
        auth: {
          userId: user.id,
          username: user.username,
          isAdmin: user.isAdmin
        }
      });

      setSocket(newSocket);

      // 监听连接事件
      newSocket.on('connect', () => {
        console.log('Socket连接成功');
      });

      // 监听在线用户更新
      newSocket.on('users-update', (users) => {
        setOnlineUsers(users);
      });

      // 监听房间列表更新
      newSocket.on('rooms-update', (roomList) => {
        setRooms(roomList);
      });

      // 监听用户加入房间
      newSocket.on('user-joined', (data) => {
        console.log('用户加入房间:', data);
      });

      // 监听用户离开房间
      newSocket.on('user-left', (data) => {
        console.log('用户离开房间:', data);
      });

      // 监听房间被强制关闭
      newSocket.on('room-closed', (data) => {
        console.log('房间被强制关闭:', data);
      });

      // 监听错误
      newSocket.on('error', (error) => {
        console.error('Socket错误:', error);
      });

      return () => {
        newSocket.close();
      };
    }
  }, [isAuthenticated, user]);

  // 加入房间
  const joinRoom = (roomId) => {
    if (socket) {
      socket.emit('join-room', { roomId });
    }
  };

  // 离开房间
  const leaveRoom = (roomId) => {
    if (socket) {
      socket.emit('leave-room', { roomId });
    }
  };

  // 获取房间列表（管理员）
  const getRooms = () => {
    if (socket && user?.isAdmin) {
      socket.emit('get-rooms');
    }
  };

  // 强制关闭房间（管理员）
  const closeRoom = (roomId) => {
    if (socket && user?.isAdmin) {
      socket.emit('close-room', { roomId });
    }
  };

  // 发送消息
  const sendMessage = (roomId, message) => {
    if (socket) {
      socket.emit('send-message', { roomId, message });
    }
  };

  const value = {
    socket,
    onlineUsers,
    rooms,
    joinRoom,
    leaveRoom,
    getRooms,
    closeRoom,
    sendMessage
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};