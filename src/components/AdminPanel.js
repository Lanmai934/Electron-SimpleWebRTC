import React, { useState, useEffect } from 'react';
import { 
  Layout, 
  Card, 
  Table, 
  Button, 
  Typography, 
  Space, 
  Modal, 
  message, 
  Tag,
  Statistic,
  Row,
  Col,
  List,
  Avatar
} from 'antd';
import { 
  LogoutOutlined, 
  DeleteOutlined, 
  EyeOutlined, 
  UserOutlined,
  VideoCameraOutlined,
  TeamOutlined,
  HomeOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const AdminPanel = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { socket, rooms, onlineUsers, getRooms, closeRoom } = useSocket();
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [roomDetailsVisible, setRoomDetailsVisible] = useState(false);

  useEffect(() => {
    // 获取房间列表
    if (socket && user?.isAdmin) {
      getRooms();
      
      // 定期刷新数据
      const interval = setInterval(() => {
        getRooms();
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [socket, user, getRooms]);

  // 强制关闭房间
  const handleCloseRoom = (roomId) => {
    Modal.confirm({
      title: '确认关闭房间',
      content: `您确定要强制关闭房间 "${roomId}" 吗？这将断开所有用户的连接。`,
      okText: '确认关闭',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => {
        closeRoom(roomId);
        message.success(`房间 ${roomId} 已关闭`);
      }
    });
  };

  // 查看房间详情
  const handleViewRoom = (room) => {
    setSelectedRoom(room);
    setRoomDetailsVisible(true);
  };

  // 退出登录
  const handleLogout = () => {
    Modal.confirm({
      title: '确认退出',
      content: '您确定要退出管理员面板吗？',
      okText: '确认',
      cancelText: '取消',
      onOk: () => {
        logout();
        navigate('/login');
      }
    });
  };

  // 房间表格列定义
  const roomColumns = [
    {
      title: '房间ID',
      dataIndex: 'id',
      key: 'id',
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: '用户数量',
      dataIndex: 'userCount',
      key: 'userCount',
      render: (count) => (
        <Tag color={count > 0 ? 'green' : 'default'}>
          <TeamOutlined /> {count}
        </Tag>
      )
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (time) => new Date(time).toLocaleString()
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '活跃' : '空闲'}
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button 
            icon={<EyeOutlined />} 
            onClick={() => handleViewRoom(record)}
            size="small"
          >
            查看
          </Button>
          <Button 
            icon={<DeleteOutlined />} 
            danger 
            onClick={() => handleCloseRoom(record.id)}
            size="small"
            disabled={record.userCount === 0}
          >
            关闭
          </Button>
        </Space>
      )
    }
  ];

  // 统计数据
  const totalRooms = rooms.length;
  const activeRooms = rooms.filter(room => room.userCount > 0).length;
  const totalUsers = onlineUsers.length;
  const usersInRooms = onlineUsers.filter(user => user.roomId).length;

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
            <VideoCameraOutlined /> 管理员面板
          </Title>
          <Text type="secondary">欢迎, {user?.username}</Text>
        </div>
        <Space>
          <Button 
            icon={<HomeOutlined />} 
            onClick={() => navigate('/room/admin')}
          >
            加入房间
          </Button>
          <Button 
            icon={<LogoutOutlined />} 
            onClick={handleLogout}
            type="text"
          >
            退出登录
          </Button>
        </Space>
      </Header>
      
      <Content style={{ padding: '24px' }}>
        {/* 统计卡片 */}
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic 
                title="总房间数" 
                value={totalRooms} 
                prefix={<HomeOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic 
                title="活跃房间" 
                value={activeRooms} 
                prefix={<VideoCameraOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic 
                title="在线用户" 
                value={totalUsers} 
                prefix={<UserOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic 
                title="房间内用户" 
                value={usersInRooms} 
                prefix={<TeamOutlined />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          {/* 房间列表 */}
          <Col xs={24} lg={16}>
            <Card 
              title="房间管理" 
              extra={
                <Button onClick={getRooms} size="small">
                  刷新
                </Button>
              }
            >
              <Table 
                columns={roomColumns}
                dataSource={rooms}
                rowKey="id"
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total) => `共 ${total} 个房间`
                }}
                scroll={{ x: 800 }}
              />
            </Card>
          </Col>

          {/* 在线用户列表 */}
          <Col xs={24} lg={8}>
            <Card title={`在线用户 (${onlineUsers.length})`}>
              <List
                dataSource={onlineUsers}
                renderItem={user => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={
                        <Avatar 
                          icon={<UserOutlined />} 
                          style={{ 
                            backgroundColor: user.isAdmin ? '#f56a00' : '#1890ff' 
                          }}
                        />
                      }
                      title={
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <span className="online-indicator"></span>
                          {user.username}
                          {user.isAdmin && (
                            <Tag color="orange" size="small" style={{ marginLeft: '8px' }}>
                              管理员
                            </Tag>
                          )}
                        </div>
                      }
                      description={
                        user.roomId ? (
                          <Text type="secondary">房间: {user.roomId}</Text>
                        ) : (
                          <Text type="secondary">未在房间中</Text>
                        )
                      }
                    />
                  </List.Item>
                )}
                style={{ maxHeight: '400px', overflowY: 'auto' }}
              />
            </Card>
          </Col>
        </Row>
      </Content>

      {/* 房间详情模态框 */}
      <Modal
        title={`房间详情 - ${selectedRoom?.id}`}
        open={roomDetailsVisible}
        onCancel={() => setRoomDetailsVisible(false)}
        footer={[
          <Button key="close" onClick={() => setRoomDetailsVisible(false)}>
            关闭
          </Button>,
          selectedRoom?.userCount > 0 && (
            <Button 
              key="closeRoom" 
              type="primary" 
              danger
              onClick={() => {
                handleCloseRoom(selectedRoom.id);
                setRoomDetailsVisible(false);
              }}
            >
              强制关闭房间
            </Button>
          )
        ]}
        width={600}
      >
        {selectedRoom && (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Text strong>房间ID:</Text>
                <br />
                <Text>{selectedRoom.id}</Text>
              </Col>
              <Col span={12}>
                <Text strong>用户数量:</Text>
                <br />
                <Text>{selectedRoom.userCount}</Text>
              </Col>
              <Col span={12}>
                <Text strong>创建时间:</Text>
                <br />
                <Text>{new Date(selectedRoom.createdAt).toLocaleString()}</Text>
              </Col>
              <Col span={12}>
                <Text strong>状态:</Text>
                <br />
                <Tag color={selectedRoom.status === 'active' ? 'green' : 'red'}>
                  {selectedRoom.status === 'active' ? '活跃' : '空闲'}
                </Tag>
              </Col>
            </Row>
            
            {selectedRoom.users && selectedRoom.users.length > 0 && (
              <div style={{ marginTop: '16px' }}>
                <Text strong>房间内用户:</Text>
                <List
                  dataSource={selectedRoom.users}
                  renderItem={user => (
                    <List.Item size="small">
                      <List.Item.Meta
                        avatar={<Avatar size="small" icon={<UserOutlined />} />}
                        title={user.username}
                        description={user.isAdmin ? '管理员' : '普通用户'}
                      />
                    </List.Item>
                  )}
                  style={{ marginTop: '8px' }}
                />
              </div>
            )}
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default AdminPanel;