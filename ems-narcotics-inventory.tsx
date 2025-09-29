import React, { useState } from 'react';
import { Plus, Package, Activity, User, Search, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

// Type definitions
interface Medication {
  id: number;
  name: string;
  quantity: number;
  minThreshold: number;
  unit: string;
}

interface NarcContent {
  narcId: number;
  quantity: number;
  tags: string[];
}

interface NarcBox {
  id: number;
  name: string;
  location: string;
  status: string;
  contents: NarcContent[];
}

interface ActivityEntry {
  id: number;
  timestamp: Date;
  user: string;
  action: string;
  details: string;
  type: string;
}

interface NewMedication {
  name: string;
  quantity: string;
  minThreshold: string;
  unit: string;
}

const EmsNarcoticsInventory: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showAddMedModal, setShowAddMedModal] = useState<boolean>(false);
  const [showEditBoxModal, setShowEditBoxModal] = useState<boolean>(false);
  const [editingBox, setEditingBox] = useState<NarcBox | null>(null);
  const [newMed, setNewMed] = useState<NewMedication>({
    name: '',
    quantity: '',
    minThreshold: '',
    unit: 'vials'
  });

  // Initial master supply data
  const [masterSupply, setMasterSupply] = useState<Medication[]>([
    { id: 1, name: 'Morphine 10mg', quantity: 50, minThreshold: 20, unit: 'vials' },
    { id: 2, name: 'Fentanyl 100mcg', quantity: 30, minThreshold: 15, unit: 'vials' },
    { id: 3, name: 'Midazolam 5mg', quantity: 25, minThreshold: 10, unit: 'vials' },
    { id: 4, name: 'Ketamine 100mg', quantity: 40, minThreshold: 20, unit: 'vials' }
  ]);

  // Deployed narc boxes
  const [narcBoxes, setNarcBoxes] = useState<NarcBox[]>([
    {
      id: 1,
      name: 'Unit 101 - Ambulance A',
      location: 'Station 1',
      status: 'active',
      contents: [
        { narcId: 1, quantity: 4, tags: ['M001A', 'M002A', 'M003A', 'M004A'] },
        { narcId: 2, quantity: 2, tags: ['F001A', 'F002A'] },
        { narcId: 3, quantity: 3, tags: ['MD001A', 'MD002A', 'MD003A'] }
      ]
    },
    {
      id: 2,
      name: 'Unit 102 - Ambulance B',
      location: 'Station 2',
      status: 'active',
      contents: [
        { narcId: 1, quantity: 4, tags: ['M005B', 'M006B', 'M007B', 'M008B'] },
        { narcId: 4, quantity: 2, tags: ['K001B', 'K002B'] }
      ]
    }
  ]);

  // Activity log
  const [activityLog, setActivityLog] = useState<ActivityEntry[]>([]);

  // Generate unique tag for new narcotics
  const generateTag = (narcName: string, boxId: number): string => {
    const prefix = narcName.split(' ')[0].charAt(0);
    const timestamp = Date.now().toString().slice(-4);
    const boxSuffix = String.fromCharCode(65 + boxId - 1); // A, B, C, etc.
    return `${prefix}${timestamp}${boxSuffix}`;
  };

  // Log activity
  const logActivity = (user: string, action: string, details: string, type: string = 'general'): void => {
    const newActivity: ActivityEntry = {
      id: Date.now(),
      timestamp: new Date(),
      user,
      action,
      details,
      type
    };
    setActivityLog((prev: ActivityEntry[]) => [newActivity, ...prev]);
  };

  // Add new medication to master supply
  const addNewMedication = (): void => {
    if (!newMed.name || !newMed.quantity || !newMed.minThreshold) {
      alert('Please fill in all fields');
      return;
    }

    const newMedication: Medication = {
      id: Date.now(),
      name: newMed.name,
      quantity: parseInt(newMed.quantity),
      minThreshold: parseInt(newMed.minThreshold),
      unit: newMed.unit
    };

    setMasterSupply((prev: Medication[]) => [...prev, newMedication]);
    logActivity(
      currentUser,
      'Added new medication',
      `Added ${newMedication.name} to master supply (${newMedication.quantity} ${newMedication.unit})`,
      'admin'
    );

    setNewMed({ name: '', quantity: '', minThreshold: '', unit: 'vials' });
    setShowAddMedModal(false);
  };

  // Edit narc box
  const updateNarcBox = (updatedBox: NarcBox): void => {
    setNarcBoxes((prev: NarcBox[]) => prev.map((box: NarcBox) => 
      box.id === updatedBox.id ? updatedBox : box
    ));
    
    logActivity(
      currentUser,
      'Updated narc box',
      `Updated details for ${updatedBox.name}`,
      'admin'
    );
    
    setShowEditBoxModal(false);
    setEditingBox(null);
  };

  // Add new narc box
  const addNewNarcBox = (): void => {
    const name = prompt('Enter box name (e.g., "Unit 103 - Ambulance C"):');
    const location = prompt('Enter location (e.g., "Station 3"):');
    
    if (name && location) {
      const newBox: NarcBox = {
        id: Date.now(),
        name,
        location,
        status: 'active',
        contents: []
      };
      
      setNarcBoxes((prev: NarcBox[]) => [...prev, newBox]);
      logActivity(
        currentUser,
        'Created narc box',
        `Created new narc box: ${name} at ${location}`,
        'admin'
      );
    }
  };

  // Use narcotic (generates new tag)
  const useNarcotic = (boxId: number, narcId: number, tagUsed: string): void => {
    setNarcBoxes((prev: NarcBox[]) => prev.map((box: NarcBox) => {
      if (box.id === boxId) {
        return {
          ...box,
          contents: box.contents.map((content: NarcContent) => {
            if (content.narcId === narcId) {
              const newTags = content.tags.filter((tag: string) => tag !== tagUsed);
              return {
                ...content,
                quantity: content.quantity - 1,
                tags: newTags
              };
            }
            return content;
          }).filter((content: NarcContent) => content.quantity > 0)
        };
      }
      return box;
    }));

    const narcName = masterSupply.find((n: Medication) => n.id === narcId)?.name;
    const boxName = narcBoxes.find((b: NarcBox) => b.id === boxId)?.name;
    logActivity(
      currentUser,
      'Used narcotic',
      `Used ${narcName} (Tag: ${tagUsed}) from ${boxName}`,
      'usage'
    );
  };

  // Restock box
  const restockBox = (boxId: number, narcId: number, quantity: number): void => {
    const narcName = masterSupply.find((n: Medication) => n.id === narcId)?.name;
    const newTags = Array.from({ length: quantity }, () => generateTag(narcName || '', boxId));
    
    setNarcBoxes((prev: NarcBox[]) => prev.map((box: NarcBox) => {
      if (box.id === boxId) {
        const existingContent = box.contents.find((c: NarcContent) => c.narcId === narcId);
        if (existingContent) {
          return {
            ...box,
            contents: box.contents.map((content: NarcContent) => {
              if (content.narcId === narcId) {
                return {
                  ...content,
                  quantity: content.quantity + quantity,
                  tags: [...content.tags, ...newTags]
                };
              }
              return content;
            })
          };
        } else {
          return {
            ...box,
            contents: [...box.contents, {
              narcId,
              quantity,
              tags: newTags
            }]
          };
        }
      }
      return box;
    }));

    // Update master supply
    setMasterSupply((prev: Medication[]) => prev.map((item: Medication) => {
      if (item.id === narcId) {
        return { ...item, quantity: item.quantity - quantity };
      }
      return item;
    }));

    const boxName = narcBoxes.find((b: NarcBox) => b.id === boxId)?.name;
    logActivity(
      currentUser,
      'Restocked box',
      `Added ${quantity} ${narcName} vials to ${boxName}`,
      'restock'
    );
  };

  const filteredBoxes = narcBoxes.filter((box: NarcBox) => 
    box.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    box.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockItems = masterSupply.filter((item: Medication) => item.quantity <= item.minThreshold);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-900 text-white p-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">EMS Narcotics Inventory</h1>
            <p className="text-blue-200">Controlled Substance Management System</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <User size={16} />
              <span>{currentUser}</span>
            </div>
            <select 
              value={currentUser} 
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setCurrentUser(e.target.value)}
              className="bg-blue-800 text-white px-3 py-1 rounded border border-blue-700"
              title="Select User"
            >
              <option value="">Select User</option>
            </select>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4">
          <div className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: Activity },
              { id: 'boxes', label: 'Narc Boxes', icon: Package },
              { id: 'master', label: 'Master Supply', icon: Plus },
              { id: 'activity', label: 'Activity Log', icon: Clock }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium text-sm ${
                    activeTab === tab.id 
                      ? 'border-blue-500 text-blue-600' 
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Total Narc Boxes</h3>
                <p className="text-3xl font-bold text-blue-600">{narcBoxes.length}</p>
                <p className="text-sm text-gray-500">Active deployment</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Low Stock Alerts</h3>
                <p className="text-3xl font-bold text-red-600">{lowStockItems.length}</p>
                <p className="text-sm text-gray-500">Items below threshold</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Recent Activity</h3>
                <p className="text-3xl font-bold text-green-600">{activityLog.length}</p>
                <p className="text-sm text-gray-500">Total logged actions</p>
              </div>
            </div>

            {lowStockItems.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="text-red-600" size={20} />
                  <h3 className="text-lg font-semibold text-red-800">Low Stock Alerts</h3>
                </div>
                <div className="space-y-2">
                  {lowStockItems.map(item => (
                    <div key={item.id} className="flex justify-between items-center">
                      <span className="text-red-700">{item.name}</span>
                      <span className="text-red-600 font-medium">
                        {item.quantity} {item.unit} (Min: {item.minThreshold})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Narc Boxes Tab */}
        {activeTab === 'boxes' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Narcotic Boxes</h2>
              <div className="flex items-center gap-4">
                <button
                  onClick={addNewNarcBox}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
                >
                  <Plus size={16} />
                  Add New Box
                </button>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="text"
                    placeholder="Search boxes..."
                    value={searchTerm}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredBoxes.map(box => (
                <div key={box.id} className="bg-white rounded-lg shadow-lg p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold">{box.name}</h3>
                      <p className="text-gray-500">{box.location}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        box.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {box.status}
                      </span>
                      <button
                        onClick={() => {
                          setEditingBox(box);
                          setShowEditBoxModal(true);
                        }}
                        className="text-gray-500 hover:text-gray-700 p-1"
                        title="Edit box"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {box.contents.map(content => {
                      const narcInfo = masterSupply.find(n => n.id === content.narcId);
                      return (
                        <div key={content.narcId} className="border border-gray-200 rounded p-3">
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-medium">{narcInfo?.name}</span>
                            <span className="text-sm text-gray-500">Qty: {content.quantity}</span>
                          </div>
                          
                          <div className="flex flex-wrap gap-1 mb-2">
                            {content.tags.map(tag => (
                              <span key={tag} className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                                {tag}
                              </span>
                            ))}
                          </div>

                          <div className="flex gap-2">
                            <select 
                              className="text-sm border border-gray-300 rounded px-2 py-1"
                              title="Use narcotic"
                              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                                if (e.target.value) {
                                  useNarcotic(box.id, content.narcId, e.target.value);
                                  e.target.value = '';
                                }
                              }}
                            >
                              <option value="">Use narcotic...</option>
                              {content.tags.map(tag => (
                                <option key={tag} value={tag}>{tag}</option>
                              ))}
                            </select>
                            
                            <button
                              onClick={() => {
                                const quantity = prompt('Enter quantity to restock:');
                                if (quantity && !isNaN(Number(quantity))) {
                                  restockBox(box.id, content.narcId, parseInt(quantity));
                                }
                              }}
                              className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                            >
                              Restock
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    <button
                      onClick={() => {
                        const narcIdStr = prompt('Enter narcotic ID to add:');
                        const quantityStr = prompt('Enter quantity:');
                        if (narcIdStr && quantityStr) {
                          const narcId = parseInt(narcIdStr);
                          const quantity = parseInt(quantityStr);
                          if (!isNaN(narcId) && !isNaN(quantity) && masterSupply.find(n => n.id === narcId)) {
                            restockBox(box.id, narcId, quantity);
                          }
                        }
                      }}
                      className="w-full text-sm border-2 border-dashed border-gray-300 text-gray-500 py-2 rounded hover:border-gray-400"
                    >
                      + Add New Narcotic
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Master Supply Tab */}
        {activeTab === 'master' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Master Supply</h2>
              <button
                onClick={() => setShowAddMedModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <Plus size={16} />
                Add New Medication
              </button>
            </div>
            
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Narcotic Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Current Stock
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Min Threshold
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {masterSupply.map(item => (
                    <tr key={item.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {item.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.minThreshold} {item.unit}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {item.quantity <= item.minThreshold ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            <AlertTriangle size={12} className="mr-1" />
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <CheckCircle size={12} className="mr-1" />
                            In Stock
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => {
                            const quantity = prompt('Enter quantity to add to master supply:');
                            if (quantity && !isNaN(Number(quantity))) {
                              setMasterSupply(prev => prev.map(supply => {
                                if (supply.id === item.id) {
                                  return { ...supply, quantity: supply.quantity + parseInt(quantity) };
                                }
                                return supply;
                              }));
                              logActivity(
                                currentUser,
                                'Restocked master supply',
                                `Added ${quantity} ${item.unit} of ${item.name} to master supply`,
                                'restock'
                              );
                            }
                          }}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Restock
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Activity Log Tab */}
        {activeTab === 'activity' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Activity Log</h2>
            
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <p className="text-sm text-gray-600">All narcotic-related activities are logged here for compliance and audit purposes.</p>
              </div>
              
              <div className="divide-y divide-gray-200">
                {activityLog.map(activity => (
                  <div key={activity.id} className="px-6 py-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${
                            activity.type === 'usage' ? 'bg-red-500' :
                            activity.type === 'restock' ? 'bg-green-500' :
                            activity.type === 'admin' ? 'bg-purple-500' :
                            'bg-blue-500'
                          }`}></div>
                          <span className="font-medium text-gray-900">{activity.action}</span>
                          <span className="text-sm text-gray-500">by {activity.user}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1 ml-6">{activity.details}</p>
                      </div>
                      <div className="text-sm text-gray-500">
                        {activity.timestamp.toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Medication Modal */}
      {showAddMedModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add New Medication</h3>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="med-name" className="block text-sm font-medium text-gray-700 mb-1">
                  Medication Name
                </label>
                <input
                  id="med-name"
                  type="text"
                  value={newMed.name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewMed(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="e.g., Morphine 10mg"
                />
              </div>
              
              <div>
                <label htmlFor="med-quantity" className="block text-sm font-medium text-gray-700 mb-1">
                  Initial Quantity
                </label>
                <input
                  id="med-quantity"
                  type="number"
                  value={newMed.quantity}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewMed(prev => ({ ...prev, quantity: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="50"
                />
              </div>
              
              <div>
                <label htmlFor="med-threshold" className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Threshold
                </label>
                <input
                  id="med-threshold"
                  type="number"
                  value={newMed.minThreshold}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewMed(prev => ({ ...prev, minThreshold: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="20"
                />
              </div>
              
              <div>
                <label htmlFor="med-unit" className="block text-sm font-medium text-gray-700 mb-1">
                  Unit
                </label>
                <select
                  id="med-unit"
                  value={newMed.unit}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setNewMed(prev => ({ ...prev, unit: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  title="Select unit type"
                >
                  <option value="vials">Vials</option>
                  <option value="ampules">Ampules</option>
                  <option value="tablets">Tablets</option>
                  <option value="syringes">Syringes</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowAddMedModal(false);
                  setNewMed({ name: '', quantity: '', minThreshold: '', unit: 'vials' });
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={addNewMedication}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add Medication
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Box Modal */}
      {showEditBoxModal && editingBox && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit Narcotic Box</h3>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="edit-box-name" className="block text-sm font-medium text-gray-700 mb-1">
                  Box Name
                </label>
                <input
                  id="edit-box-name"
                  type="text"
                  value={editingBox?.name || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditingBox(prev => prev ? ({ ...prev, name: e.target.value }) : null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Enter box name"
                />
              </div>
              
              <div>
                <label htmlFor="edit-box-location" className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <input
                  id="edit-box-location"
                  type="text"
                  value={editingBox?.location || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditingBox(prev => prev ? ({ ...prev, location: e.target.value }) : null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Enter location"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={editingBox?.status || 'active'}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setEditingBox(prev => prev ? ({ ...prev, status: e.target.value }) : null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  title="Select box status"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowEditBoxModal(false);
                  setEditingBox(null);
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => updateNarcBox(editingBox)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmsNarcoticsInventory;