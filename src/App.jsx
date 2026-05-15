import React, { useState, useEffect } from 'react';
import { 
  Search, MoreHorizontal, Home, Users, Calendar, 
  MessageCircle, CreditCard, Settings, MoreVertical, 
  Download, Phone, Thermometer, Heart, Activity, Calendar as CalendarIcon
} from 'lucide-react';

// --- CUSTOM SVG CHART COMPONENT ---
const BloodPressureChart = ({ history }) => {
  if (!history || history.length === 0) return null;
  
  // Take last 6 months and reverse to show chronological order left-to-right
  const chartData = history.slice(0, 6).reverse();
  const maxVal = 180;
  const minVal = 60;
  const range = maxVal - minVal;

  // SVG coordinates mapping
  const getX = (index) => (index / (chartData.length - 1)) * 100;
  const getY = (val) => 100 - ((val - minVal) / range) * 100;

  // Generate smooth cubic bezier path
  const generatePath = (type) => {
    return chartData.map((d, i) => {
      const val = type === 'sys' ? d.blood_pressure.systolic.value : d.blood_pressure.diastolic.value;
      const x = getX(i);
      const y = getY(val);
      if (i === 0) return `M ${x} ${y}`;
      
      const prevX = getX(i - 1);
      const prevVal = type === 'sys' ? chartData[i-1].blood_pressure.systolic.value : chartData[i-1].blood_pressure.diastolic.value;
      const prevY = getY(prevVal);
      
      const cp1x = prevX + (x - prevX) / 2;
      return `C ${cp1x} ${prevY}, ${cp1x} ${y}, ${x} ${y}`;
    }).join(' ');
  };

  return (
    <div className="relative w-full h-[220px] mt-4">
      {/* Y-Axis Grid Lines & Labels */}
      <div className="absolute inset-0 flex flex-col justify-between text-xs text-gray-500 pb-6 pr-4">
        {[180, 160, 140, 120, 100, 80, 60].map((val) => (
          <div key={val} className="flex items-center w-full">
            <span className="w-8 text-right mr-2">{val}</span>
            <div className="flex-1 border-b border-gray-300 border-dashed"></div>
          </div>
        ))}
      </div>

      {/* SVG Chart */}
      <div className="absolute inset-0 pl-10 pb-6">
        <svg viewBox="0 -5 100 110" className="w-full h-full overflow-visible" preserveAspectRatio="none">
          {/* Diastolic Line (Purple) */}
          <path d={generatePath('dia')} fill="none" stroke="#8C6FE6" strokeWidth="1.5" />
          {chartData.map((d, i) => (
            <circle key={`dia-${i}`} cx={getX(i)} cy={getY(d.blood_pressure.diastolic.value)} r="2.5" fill="#8C6FE6" stroke="white" strokeWidth="1" />
          ))}

          {/* Systolic Line (Pink) */}
          <path d={generatePath('sys')} fill="none" stroke="#E66FD2" strokeWidth="1.5" />
          {chartData.map((d, i) => (
            <circle key={`sys-${i}`} cx={getX(i)} cy={getY(d.blood_pressure.systolic.value)} r="2.5" fill="#E66FD2" stroke="white" strokeWidth="1" />
          ))}
        </svg>
      </div>

      {/* X-Axis Labels */}
      <div className="absolute bottom-0 left-10 right-0 flex justify-between text-xs text-gray-500">
        {chartData.map((d, i) => (
          <span key={i} className="text-center">{`${d.month.substring(0,3)}, ${d.year}`}</span>
        ))}
      </div>
    </div>
  );
};


// --- MAIN APP COMPONENT ---
export default function App() {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Base64 encoding for 'coalition:skills-test'
        const authHeader = 'Basic ' + btoa('coalition:skills-test');
        
        const response = await fetch('https://fedskillstest.coalitiontechnologies.workers.dev', {
          headers: {
            'Authorization': authHeader
          }
        });
        
        const data = await response.json();
        setPatients(data);
        
        // Find Jessica Taylor to match the screenshot, fallback to first patient
        const jessica = data.find(p => p.name === 'Jessica Taylor');
        setSelectedPatient(jessica || data[0]);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div className="flex items-center justify-center min-h-screen bg-[#F6F7F8]">Loading Dashboard...</div>;
  if (!selectedPatient) return <div className="flex items-center justify-center min-h-screen">No data available.</div>;

  const latestVitals = selectedPatient.diagnosis_history[0];

  return (
    <div className="min-h-screen bg-[#F6F7F8] p-4 font-sans text-[#072635]">
      
      {/* NAVBAR */}
      <nav className="bg-white rounded-full px-6 py-3 flex items-center justify-between shadow-sm mb-6 max-w-[1400px] mx-auto">
        <div className="flex items-center gap-2">
          <img src="https://i.postimg.cc/x8mXQR8Y/Screenshot-2026-05-07-133320.png" alt="Tech.Care" className="h-8" />
       <h2 className="text-xl font-bold">Tech.Care</h2>
        </div>
        
        <div className="hidden md:flex items-center gap-6 font-semibold text-sm">
          <div className="flex items-center gap-2 text-gray-500 cursor-pointer hover:text-black"><Home size={18}/> Overview</div>
          <div className="flex items-center gap-2 bg-[#01F0D0] text-black px-4 py-2 rounded-full cursor-pointer"><Users size={18}/> Patients</div>
          <div className="flex items-center gap-2 text-gray-500 cursor-pointer hover:text-black"><Calendar size={18}/> Schedule</div>
          <div className="flex items-center gap-2 text-gray-500 cursor-pointer hover:text-black"><MessageCircle size={18}/> Message</div>
          <div className="flex items-center gap-2 text-gray-500 cursor-pointer hover:text-black"><CreditCard size={18}/> Transactions</div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 border-r border-gray-200 pr-4">
            <img src="https://encrypted-tbn1.gstatic.com/images?q=tbn:ANd9GcQjZ5Mh4v0WE7xLAzeHDqTxaYWDFin-CEUd_WYNNAvAZ8mDUhWF" alt="Dr. Simmons" className="w-10 h-10 rounded-full" />
            <div className="text-sm">
              <p className="font-bold">Dr. Jose Simmons</p>
              <p className="text-gray-500">General Practitioner</p>
            </div>
          </div>
          <Settings size={20} className="text-gray-500 cursor-pointer"/>
          <MoreVertical size={20} className="text-gray-500 cursor-pointer"/>
        </div>
      </nav>

      {/* MAIN GRID LAYOUT */}
      <div className="flex flex-col lg:flex-row gap-6 max-w-[1400px] mx-auto">
        
        {/* LEFT SIDEBAR: PATIENTS LIST */}
        <div className="bg-white rounded-3xl p-4 w-full lg:w-[25%] shadow-sm h-[850px] flex flex-col">
          <div className="flex justify-between items-center mb-6 px-2">
            <h2 className="text-2xl font-bold text-[#072635]">Patients</h2>
            <Search size={20} className="text-gray-500 cursor-pointer" />
          </div>
          
          <div className="overflow-y-auto pr-2 flex-1 scrollbar-hide">
            {patients.map((patient, idx) => (
              <div 
                key={idx} 
                onClick={() => setSelectedPatient(patient)}
                className={`flex items-center justify-between p-3 rounded-xl mb-2 cursor-pointer transition-colors ${selectedPatient.name === patient.name ? 'bg-[#D8FCF7]' : 'hover:bg-gray-50'}`}
              >
                <div className="flex items-center gap-3">
                  <img src={patient.profile_picture} alt={patient.name} className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <p className="font-bold text-[15px]">{patient.name}</p>
                    <p className="text-gray-500 text-sm">{patient.gender}, {patient.age}</p>
                  </div>
                </div>
                <MoreHorizontal size={20} className="text-gray-500" />
              </div>
            ))}
          </div>
        </div>

        {/* CENTER CONTENT */}
        <div className="flex-1 flex flex-col gap-6">
          
          {/* Diagnosis History */}
          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h2 className="text-2xl font-bold mb-6">Diagnosis History</h2>
            
            {/* Chart Area */}
            <div className="bg-[#F4F0FE] rounded-2xl p-6 mb-6 flex flex-col lg:flex-row gap-6">
              <div className="flex-1">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-lg">Blood Pressure</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500 bg-transparent">
                    Last 6 months <span className="text-xs">▼</span>
                  </div>
                </div>
                <BloodPressureChart history={selectedPatient.diagnosis_history} />
              </div>
              
              <div className="w-full lg:w-[200px] flex flex-col justify-start gap-4">
                {/* Systolic Stats */}
                <div className="border-b border-gray-300 pb-4">
                  <div className="flex items-center gap-2 mb-2 text-sm font-semibold">
                    <span className="w-3 h-3 rounded-full bg-[#E66FD2]"></span> Systolic
                  </div>
                  <p className="text-[28px] font-bold leading-none mb-2">{latestVitals.blood_pressure.systolic.value}</p>
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <span className="text-lg leading-none">▲</span> {latestVitals.blood_pressure.systolic.levels}
                  </p>
                </div>
                {/* Diastolic Stats */}
                <div>
                  <div className="flex items-center gap-2 mb-2 text-sm font-semibold">
                    <span className="w-3 h-3 rounded-full bg-[#8C6FE6]"></span> Diastolic
                  </div>
                  <p className="text-[28px] font-bold leading-none mb-2">{latestVitals.blood_pressure.diastolic.value}</p>
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <span className="text-lg leading-none">▼</span> {latestVitals.blood_pressure.diastolic.levels}
                  </p>
                </div>
              </div>
            </div>

            {/* Vitals Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#E0F3FA] p-4 rounded-xl flex flex-col gap-3">
                <div className="bg-white p-2 rounded-full w-max"><Activity className="text-blue-400" size={24}/></div>
                <div>
                  <p className="text-sm font-medium">Respiratory Rate</p>
                  <p className="text-3xl font-bold">{latestVitals.respiratory_rate.value} bpm</p>
                </div>
                <p className="text-sm text-gray-600 mt-2">{latestVitals.respiratory_rate.levels}</p>
              </div>

              <div className="bg-[#FFE6E9] p-4 rounded-xl flex flex-col gap-3">
                <div className="bg-white p-2 rounded-full w-max"><Thermometer className="text-red-400" size={24}/></div>
                <div>
                  <p className="text-sm font-medium">Temperature</p>
                  <p className="text-3xl font-bold">{latestVitals.temperature.value}°F</p>
                </div>
                <p className="text-sm text-gray-600 mt-2">{latestVitals.temperature.levels}</p>
              </div>

              <div className="bg-[#FFE6F1] p-4 rounded-xl flex flex-col gap-3">
                <div className="bg-white p-2 rounded-full w-max"><Heart className="text-pink-500" size={24}/></div>
                <div>
                  <p className="text-sm font-medium">Heart Rate</p>
                  <p className="text-3xl font-bold">{latestVitals.heart_rate.value} bpm</p>
                </div>
                <p className="text-sm text-gray-600 mt-2 flex items-center gap-1">
                  <span className="text-lg leading-none">▼</span> {latestVitals.heart_rate.levels}
                </p>
              </div>
            </div>
          </div>

          {/* Diagnostic List Table */}
          <div className="bg-white rounded-3xl p-6 shadow-sm flex-1">
            <h2 className="text-2xl font-bold mb-6">Diagnostic List</h2>
            <div className="bg-[#F6F7F8] rounded-full px-6 py-3 flex text-sm font-bold mb-4">
              <div className="w-[30%]">Problem/Diagnosis</div>
              <div className="w-[50%]">Description</div>
              <div className="w-[20%]">Status</div>
            </div>
            <div className="h-[200px] overflow-y-auto scrollbar-hide">
              {selectedPatient.diagnostic_list.map((item, idx) => (
                <div key={idx} className="flex px-6 py-4 border-b border-gray-100 text-sm">
                  <div className="w-[30%]">{item.name}</div>
                  <div className="w-[50%] pr-4">{item.description}</div>
                  <div className="w-[20%]">{item.status}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR: PROFILE & LABS */}
        <div className="w-full lg:w-[25%] flex flex-col gap-6">
          
          {/* Patient Profile */}
          <div className="bg-white rounded-3xl p-6 shadow-sm flex flex-col items-center">
            <img src={selectedPatient.profile_picture} alt={selectedPatient.name} className="w-40 h-40 rounded-full mb-4 object-cover" />
            <h2 className="text-2xl font-bold mb-8">{selectedPatient.name}</h2>
            
            <div className="w-full flex flex-col gap-6 mb-8">
              <div className="flex items-center gap-4">
                <div className="bg-[#F6F7F8] p-3 rounded-full"><CalendarIcon size={20} className="text-gray-700"/></div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Date Of Birth</p>
                  <p className="text-sm font-bold">{selectedPatient.date_of_birth}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="bg-[#F6F7F8] p-3 rounded-full"><Users size={20} className="text-gray-700"/></div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Gender</p>
                  <p className="text-sm font-bold">{selectedPatient.gender}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="bg-[#F6F7F8] p-3 rounded-full"><Phone size={20} className="text-gray-700"/></div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Contact Info.</p>
                  <p className="text-sm font-bold">{selectedPatient.phone_number}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="bg-[#F6F7F8] p-3 rounded-full"><Phone size={20} className="text-gray-700"/></div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Emergency Contacts</p>
                  <p className="text-sm font-bold">{selectedPatient.emergency_contact}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="bg-[#F6F7F8] p-3 rounded-full"><CreditCard size={20} className="text-gray-700"/></div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Insurance Provider</p>
                  <p className="text-sm font-bold">{selectedPatient.insurance_provider}</p>
                </div>
              </div>
            </div>

            <button className="bg-[#01F0D0] hover:bg-[#00D9BA] transition-colors w-full py-3 rounded-full font-bold text-sm">
              Show All Information
            </button>
          </div>

          {/* Lab Results */}
          <div className="bg-white rounded-3xl p-6 shadow-sm flex-1">
            <h2 className="text-2xl font-bold mb-4">Lab Results</h2>
            <div className="flex flex-col gap-2 h-[220px] overflow-y-auto scrollbar-hide pr-2">
              {selectedPatient.lab_results.map((result, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 hover:bg-[#F6F7F8] rounded-lg cursor-pointer transition-colors">
                  <span className="text-sm">{result}</span>
                  <Download size={18} className="text-gray-700" />
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}