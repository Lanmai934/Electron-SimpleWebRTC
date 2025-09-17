import React, { useState, useEffect, useRef } from 'react';
import { Layout, Card, List, Avatar, Button, Typography, Space, message, Modal } from 'antd';
import { 
  AudioOutlined, 
  AudioMutedOutlined, 
  VideoCameraOutlined, 
  VideoCameraAddOutlined,
  DesktopOutlined,
  PhoneOutlined,
  LogoutOutlined,
  UserOutlined
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import SimpleWebRTC from 'simplewebrtc';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;

const Room = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { socket, onlineUsers, joinRoom, leaveRoom } = useSocket();
  
  const [webrtc, setWebrtc] = useState(null);
  const [localVideo, setLocalVideo] = useState(true);
  const [localAudio, setLocalAudio] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [remoteVideos, setRemoteVideos] = useState([]);
  const [roomUsers, setRoomUsers] = useState([]);
  
  const localVideoRef = useRef(null);
  const remoteVideosRef = useRef({});

  useEffect(() => {
    if (socket && user) {
      // 加入房间
      joinRoom(roomId);
      
      // 初始化WebRTC
      const webrtcInstance = new SimpleWebRTC({
        localVideoEl: localVideoRef.current,
        remoteVideosEl: '',
        autoRequestMedia: true,
        debug: false,
        detectSpeakingEvents: true,
        autoAdjustMic: false
      });

      webrtcInstance.on('readyToCall', () => {
        console.log('WebRTC准备就绪');
        webrtcInstance.joinRoom(roomId);
      });

      webrtcInstance.on('videoAdded', (video, peer) => {
        console.log('添加远程视频:', peer.id);
        setRemoteVideos(prev => {
          const newVideos = [...prev];
          const existingIndex = newVideos.findIndex(v => v.peerId === peer.id);
          if (existingIndex >= 0) {
            newVideos[existingIndex] = { video, peerId: peer.id, peer };
          } else {
            newVideos.push({ video, peerId: peer.id, peer });
          }
          return newVideos;
        });
      });

      webrtcInstance.on('videoRemoved', (video, peer) => {
        console.log('移除远程视频:', peer.id);
        setRemoteVideos(prev => prev.filter(v => v.peerId !== peer.id));
      });

      webrtcInstance.on('localStream', (stream) => {
        console.log('获取本地流');
      });

      setWebrtc(webrtcInstance);

      // 监听房间用户更新
      socket.on('room-users-update', (users) => {
        setRoomUsers(users.filter(u => u.roomId === roomId));
      });

      return () => {
        leaveRoom(roomId);
        if (webrtcInstance) {
          webrtcInstance.leaveRoom();
          webrtcInstance.disconnect();
        }
      };
    }
  }, [socket, user, roomId, joinRoom, leaveRoom]);

  // 切换音频
  const toggleAudio = () => {
    if (webrtc) {
      if (localAudio) {
        webrtc.mute();
      } else {
        webrtc.unmute();
      }
      setLocalAudio(!localAudio);
    }
  };

  // 切换视频
  const toggleVideo = () => {
    if (webrtc) {
      if (localVideo) {
        webrtc.pauseVideo();
      } else {
        webrtc.resumeVideo();
      }
      setLocalVideo(!localVideo);
    }
  };

  // 屏幕共享
  const toggleScreenShare = () => {
    if (webrtc) {
      if (isScreenSharing) {
        webrtc.stopScreenShare();
        setIsScreenSharing(false);
        message.success('已停止屏幕共享');
      } else {
        webrtc.shareScreen((err) => {
          if (err) {
            message.error('屏幕共享失败: ' + err.message);
          } else {
            setIsScreenSharing(true);
            message.success('开始屏幕共享');
          }
        });
      }
    }
  };

  // 结束通话
  const endCall = () => {
    Modal.confirm({
      title: '确认离开房间',
      content: '您确定要离开当前房间吗？',
      okText: '确认',
      cancelText: '取消',
      onOk: () => {
        if (webrtc) {
          webrtc.leaveRoom();
          webrtc.disconnect();
        }
        navigate('/login');
      }
    });
  };

  // 退出登录
  const handleLogout = () => {
    Modal.confirm({
      title: '确认退出',
      content: '您确定要退出登录吗？',
      okText: '确认',
      cancelText: '取消',
      onOk: () => {
        if (webrtc) {
          webrtc.leaveRoom();
          webrtc.disconnect();
        }
        logout();
        navigate('/login');
      }
    });
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        background: '#fff', 
        padding: '0 24px', 
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <Title level={4} style={{ margin: 0, color: '#1890ff' }}>
            房间: {roomId}
          </Title>
          <Text type="secondary">欢迎, {user?.username}</Text>
        </div>
        <Space>
          <Button 
            icon={<LogoutOutlined />} 
            onClick={handleLogout}
            type="text"
          >
            退出登录
          </Button>
        </Space>
      </Header>
      
      <Layout>
        <Content style={{ padding: '24px' }}>
          <Card 
            title="视频通话" 
            style={{ marginBottom: '24px' }}
            bodyStyle={{ padding: '16px' }}
          >
            <div className="video-container">
              {/* 本地视频 */}
              <video 
                ref={localVideoRef}
                className="local-video"
                autoPlay 
                muted 
                playsInline
              />
              
              {/* 远程视频 */}
              <div style={{ width: '100%', height: '100%', display: 'flex', flexWrap: 'wrap' }}>
                {remoteVideos.map((remoteVideo, index) => (
                  <div key={remoteVideo.peerId} style={{ 
                    flex: remoteVideos.length === 1 ? '1' : '0 0 50%',
                    height: remoteVideos.length === 1 ? '100%' : '50%'
                  }}>
                    <video 
                      ref={el => {
                        if (el && remoteVideo.video) {
                          el.srcObject = remoteVideo.video.srcObject;
                        }
                      }}
                      className="remote-video"
                      autoPlay 
                      playsInline
                    />
                  </div>
                ))}
                {remoteVideos.length === 0 && (
                  <div style={{ 
                    width: '100%', 
                    height: '100%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    color: '#fff',
                    fontSize: '18px'
                  }}>
                    等待其他用户加入...
                  </div>
                )}
              </div>
              
              {/* 控制按钮 */}
              <div className="video-controls">
                <Button 
                  className={`control-btn ${localAudio ? 'video-btn' : 'mute-btn'}`}
                  icon={localAudio ? <AudioOutlined /> : <AudioMutedOutlined />}
                  onClick={toggleAudio}
                  shape="circle"
                  size="large"
                />
                <Button 
                  className={`control-btn ${localVideo ? 'video-btn' : 'mute-btn'}`}
                  icon={localVideo ? <VideoCameraOutlined /> : <VideoCameraAddOutlined />}
                  onClick={toggleVideo}
                  shape="circle"
                  size="large"
                />
                <Button 
                  className={`control-btn ${isScreenSharing ? 'mute-btn' : 'screen-btn'}`}
                  icon={<DesktopOutlined />}
                  onClick={toggleScreenShare}
                  shape="circle"
                  size="large"
                />
                <Button 
                  className="control-btn end-call-btn"
                  icon={<PhoneOutlined />}
                  onClick={endCall}
                  shape="circle"
                  size="large"
                />
              </div>
            </div>
          </Card>
        </Content>
        
        <Sider width={300} style={{ background: '#fff' }}>
          <Card 
            title={`在线用户 (${roomUsers.length})`} 
            style={{ height: '100%' }}
            bodyStyle={{ padding: '16px' }}
          >
            <List
              className="user-list"
              dataSource={roomUsers}
              renderItem={user => (
                <List.Item>
                  <List.Item.Meta
                    avatar={
                      <Avatar 
                        icon={<UserOutlined />} 
                        style={{ backgroundColor: '#1890ff' }}
                      />
                    }
                    title={
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <span className="online-indicator"></span>
                        {user.username}
                        {user.isAdmin && (
                          <Text type="secondary" style={{ marginLeft: '8px', fontSize: '12px' }}>
                            (管理员)
                          </Text>
                        )}
                      </div>
                    }
                    description={`房间: ${user.roomId}`}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Sider>
      </Layout>
    </Layout>
  );
};

export default Room;