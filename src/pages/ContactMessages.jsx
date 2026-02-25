import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getContactMessages } from '../services/adminApi';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ContactMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const data = await getContactMessages();
      // Ensure we have an array
      setMessages(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Failed to fetch messages');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Contact Messages</h1>
          <button
            onClick={logout}
            className="btn-secondary"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Messages List */}
          <div className="lg:col-span-1">
            <div className="card">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Messages ({Array.isArray(messages) ? messages.length : 0})
                </h2>
              </div>
              <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 200px)' }}>
                {(!Array.isArray(messages) || messages.length === 0) ? (
                  <div className="p-6 text-center text-gray-500">
                    No messages found
                  </div>
                ) : (
                  <ul className="divide-y divide-gray-200">
                    {messages.map((message) => (
                      <li
                        key={message._id}
                        className={`p-4 cursor-pointer hover:bg-gray-50 ${
                          selectedMessage?._id === message._id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                        }`}
                        onClick={() => setSelectedMessage(message)}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {message.name}
                            </p>
                            <p className="text-sm text-gray-500 truncate">
                              {message.email}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
                              {message.subject}
                            </p>
                          </div>
                          <div className="text-xs text-gray-400 whitespace-nowrap ml-2">
                            {new Date(message.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Message Detail */}
          <div className="lg:col-span-2">
            <div className="card h-full">
              {selectedMessage ? (
                <div className="h-full flex flex-col">
                  <div className="p-6 border-b border-gray-200">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">
                          {selectedMessage.subject}
                        </h2>
                        <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-600">
                          <div>
                            <span className="font-medium">From:</span> {selectedMessage.name}
                          </div>
                          <div>
                            <span className="font-medium">Email:</span> {selectedMessage.email}
                          </div>
                          <div>
                            <span className="font-medium">Date:</span> {formatDate(selectedMessage.createdAt)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex-1 p-6 overflow-y-auto">
                    <div className="prose max-w-none">
                      <p className="text-gray-700 whitespace-pre-wrap">
                        {selectedMessage.message}
                      </p>
                    </div>
                  </div>
                  
                  <div className="p-6 border-t border-gray-200 bg-gray-50">
                    <div className="flex space-x-3">
                      <a
                        href={`mailto:${selectedMessage.email}`}
                        className="btn-primary"
                      >
                        Reply via Email
                      </a>
                      <button
                        onClick={() => setSelectedMessage(null)}
                        className="btn-secondary"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No message selected</h3>
                    <p className="mt-1 text-sm text-gray-500">Select a message to view details</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <ToastContainer />
    </div>
  );
}