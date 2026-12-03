import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([
    {
      id: 'init-1',
      type: 'WELCOME',
      message: 'Welcome to JobMatch AI. Upload your resume to unlock real-time job matching!',
      createdAt: new Date().toISOString(),
      read: false,
    }
  ]);
  const [unreadCount, setUnreadCount] = useState(1);

  useEffect(() => {
    const rawUrl = import.meta.env.VITE_SOCKET_URL;
    const SOCKET_URL =
      rawUrl === '/'
        ? window.location.origin
        : rawUrl || (import.meta.env.PROD ? window.location.origin : 'http://localhost:5000');

    const newSocket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ['polling', 'websocket'],
    });

    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('[Socket.IO] Connected to real-time notification stream.');
      if (user && user._id) {
        newSocket.emit('join_user_room', user._id);
      }
    });

    newSocket.on('notification', (data) => {
      const newNotif = {
        id: `${Date.now()}-${Math.random()}`,
        type: data.type || 'INFO',
        message: data.message,
        jobId: data.jobId,
        createdAt: data.createdAt || new Date().toISOString(),
        read: false,
      };

      setNotifications(prev => [newNotif, ...prev]);
      setUnreadCount(prev => prev + 1);

      // Trigger hot toast for real-time notification
      toast(data.message, {
        icon: '🔔',
        style: {
          borderRadius: '10px',
          background: '#1E293B',
          color: '#F8FAFC',
          border: '1px solid rgba(99, 102, 241, 0.4)',
        },
      });
    });

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const clearNotifications = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        notifications,
        unreadCount,
        markAllAsRead,
        clearNotifications,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

