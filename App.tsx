import React, { useState, useCallback, useMemo, useRef } from 'react';
import { useTransition, animated } from '@react-spring/web';
import { CVData, Job, MatchResult, SalaryDataPoint, AppState } from './types';
import { parseCv, scoreCvAgainstJobs } from './services/geminiService';
import JobCard from './components/JobCard';
import SalaryChart from './components/SalaryChart';
import Spinner from './components/Spinner';
import { UploadIcon, BriefcaseIcon, GraduationCapIcon, CodeIcon, ExclamationTriangleIcon } from './components/icons';

// Mock Data
const MOCK_JOBS: Job[] = [
  { id: 'job-1', title: 'Senior Frontend Engineer', company: 'Innovate Inc.', location: 'Remote', description: 'Develop and maintain our next-generation user interfaces.', requirements: ['React', 'TypeScript', 'Tailwind CSS', 'GraphQL'] },
  { id: 'job-2', title: 'Full Stack Developer', company: 'DataDriven Corp.', location: 'New York, NY', description: 'Work on both frontend and backend services for our data analytics platform.', requirements: ['Node.js', 'React', 'Python', 'SQL', 'Docker'] },
  { id: 'job-3', title: 'AI/ML Engineer', company: 'Future AI', location: 'San Francisco, CA', description: 'Build and deploy machine learning models for our AI-powered products.', requirements: ['Python', 'TensorFlow', 'PyTorch', 'Cloud AI'] },
  { id: 'job-4', title: 'UX/UI Designer', company: 'Creative Solutions', location: 'Austin, TX', description: 'Design intuitive and beautiful user experiences for web and mobile.', requirements: ['Figma', 'Sketch', 'User Research', 'Prototyping'] },
];

const MOCK_SALARY_DATA: { [key: string]: SalaryDataPoint[] } = {
  'job-1': [
    { year: '2024', salary: 140000, confidenceMin: 135000, confidenceMax: 145000 },
    { year: '2025', salary: 148000, confidenceMin: 142000, confidenceMax: 155000 },
    { year: '2026', salary: 155000, confidenceMin: 148000, confidenceMax: 165000 },
  ],
  'job-2': [
    { year: '2024', salary: 130000, confidenceMin: 125000, confidenceMax: 138000 },
    { year: '2025', salary: 139000, confidenceMin: 132000, confidenceMax: 148000 },
    { year: '2026', salary: 147000, confidenceMin: 138000, confidenceMax: 159000 },
  ],
  'job-3': [
    { year: '2024', salary: 160000, confidenceMin: 150000, confidenceMax: 170000 },
    { year: '2025', salary: 172000, confidenceMin: 162000, confidenceMax: 185000 },
    { year: '2026', salary: 185000, confidenceMin: 170000, confidenceMax: 200000 },
  ],
   'job-4': [
    { year: '2024', salary: 110000, confidenceMin: 105000, confidenceMax: 115000 },
    { year: '2025', salary: 118000, confidenceMin: 112000, confidenceMax: 125000 },
    { year: '2026', salary: 125000, confidenceMin: 118000, confidenceMax: 135000 },
  ],
};

const CVUpload: React.FC<{ onAnalyze: (file: File) => void, appState: AppState }> = ({ onAnalyze, appState }) => {
    const [cvFile, setCvFile] = useState<File | null>(null);
    const [fileName, setFileName] = useState<string | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const loading = appState === AppState.UPLOADING || appState === AppState.PARSING || appState === AppState.MATCHING;

    const handleFile = useCallback((file: File) => {
        setError(null);
        if (!file) return;

        const allowedTypes = ['application/pdf', 'text/plain', 'text/markdown'];
        if (!allowedTypes.includes(file.type)) {
            setError('Please upload a PDF, TXT, or MD file.');
            return;
        }

        if (file.size > 2 * 1024 * 1024) { // 2MB limit
             setError('File is too large. Please keep it under 2MB.');
             return;
        }

        setCvFile(file);
        setFileName(file.name);
    }, []);

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    }, []);
    
    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    }, [handleFile]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleSubmit = () => {
        if (cvFile) {
            onAnalyze(cvFile);
        }
    };
    
    const handleReset = () => {
        setCvFile(null);
        setFileName(null);
        setError(null);
        if(fileInputRef.current) fileInputRef.current.value = "";
    }

    return (
        <div className="w-full max-w-2xl mx-auto p-8 bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl shadow-2xl shadow-cyan-500/10">
            <div className="text-center mb-6">
                <h2 className="text-3xl font-bold">AI Job Matcher</h2>
                <p className="mt-2 text-gray-400">Upload your CV. Our AI will analyze it and find the perfect job matches for you.</p>
            </div>

            {!fileName ? (
                <form onDragEnter={handleDrag} onSubmit={(e) => e.preventDefault()} className="relative">
                    <input ref={fileInputRef} type="file" id="file-upload" className="hidden" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" onChange={handleChange} />
                    <label htmlFor="file-upload" className={`
                        flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer
                        transition-colors duration-300
                        ${dragActive ? 'border-cyan-400 bg-gray-700/50' : 'border-gray-600 hover:border-gray-500 hover:bg-gray-800/60'}
                    `}>
                        <UploadIcon className="w-12 h-12 text-gray-400" />
                        <p className="mt-2 text-gray-400"><span className="font-semibold text-cyan-300">Click to upload</span> or drag and drop</p>
                        <p className="text-xs text-gray-500">PDF, TXT or MD file (2MB max)</p>
                    </label>
                    {dragActive && <div className="absolute top-0 left-0 w-full h-full" onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}></div>}
                </form>
            ) : (
                 <div className="p-4 bg-gray-900/50 border border-gray-600 rounded-lg text-center">
                    <p className="text-gray-300">File selected: <span className="font-semibold text-cyan-300">{fileName}</span></p>
                    <button onClick={handleReset} className="text-sm text-red-400 hover:underline mt-1" disabled={loading}>Change file</button>
                 </div>
            )}
            
            {error && <p className="mt-2 text-center text-red-400">{error}</p>}
            
            <div className="mt-6">
                <button
                    onClick={handleSubmit}
                    disabled={!cvFile || loading}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-cyan-500 text-white font-bold rounded-lg shadow-lg hover:bg-cyan-600 disabled:bg-gray-600 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-300"
                >
                    {loading ? <Spinner /> : <BriefcaseIcon className="w-5 h-5"/>}
                    {loading ? 'Analyzing...' : 'Analyze & Find Jobs'}
                </button>
            </div>
        </div>
    );
};

const CVPreview: React.FC<{ data: CVData }> = ({ data }) => {
    return (
        <div className="p-6 bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl">
            <h3 className="text-2xl font-bold text-cyan-300 mb-4">{data.personalInfo.name}</h3>
            <p className="text-gray-400 mb-6">{data.summary}</p>

            <div className="space-y-6">
                <div>
                    <h4 className="flex items-center gap-2 text-lg font-semibold text-gray-300 mb-2"><BriefcaseIcon className="w-5 h-5"/> Work Experience</h4>
                    <ul className="space-y-4">
                        {data.workExperience.map((exp, i) => (
                            <li key={i} className="pl-4 border-l-2 border-cyan-500">
                                <p className="font-bold">{exp.role} at {exp.company}</p>
                                <p className="text-sm text-gray-500">{exp.duration}</p>
                            </li>
                        ))}
                    </ul>
                </div>
                 <div>
                    <h4 className="flex items-center gap-2 text-lg font-semibold text-gray-300 mb-2"><GraduationCapIcon className="w-5 h-5"/> Education</h4>
                    <ul className="space-y-2">
                        {data.education.map((edu, i) => (
                            <li key={i} className="pl-4">
                                <p className="font-bold">{edu.degree}</p>
                                <p className="text-sm text-gray-500">{edu.institution} ({edu.year})</p>
                            </li>
                        ))}
                    </ul>
                </div>
                <div>
                    <h4 className="flex items-center gap-2 text-lg font-semibold text-gray-300 mb-2"><CodeIcon className="w-5 h-5"/> Skills</h4>
                    <div className="flex flex-wrap gap-2">
                        {data.skills.map((skill, i) => (
                            <span key={i} className="px-3 py-1 bg-cyan-500/20 text-cyan-300 text-sm rounded-full">{skill}</span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

const ProcessingIndicator: React.FC<{ appState: AppState }> = ({ appState }) => {
  const steps = [
    { state: AppState.PARSING, text: 'Parsing your CV with Gemini...' },
    { state: AppState.MATCHING, text: 'Scoring jobs against your profile...' }
  ];

  const currentStepIndex = useMemo(() => steps.findIndex(step => step.state === appState), [appState]);

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center justify-center gap-6 p-8 text-center bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl">
        <Spinner />
        <div className="flex flex-col items-start gap-3">
            {steps.map((step, index) => (
                <div key={step.state} className={`flex items-center gap-3 transition-all duration-500 ${index <= currentStepIndex ? 'opacity-100' : 'opacity-40'}`}>
                    <div className="w-5 h-5 flex items-center justify-center">
                      {index < currentStepIndex && <div className="w-4 h-4 bg-green-500 rounded-full"></div>}
                      {index === currentStepIndex && <div className="w-5 h-5"><Spinner/></div>}
                      {index > currentStepIndex && <div className="w-4 h-4 border-2 border-gray-500 rounded-full"></div>}
                    </div>
                    <p className={`text-lg ${index === currentStepIndex ? 'text-cyan-300 font-semibold' : 'text-gray-400'}`}>
                        {step.text}
                    </p>
                </div>
            ))}
        </div>
    </div>
  );
};

const ErrorDisplay: React.FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => (
    <div className="w-full max-w-md mx-auto text-center p-8 bg-red-900/50 border border-red-700 rounded-2xl">
        <ExclamationTriangleIcon className="w-12 h-12 mx-auto text-red-400" />
        <h2 className="mt-4 text-2xl font-bold text-red-200">An Error Occurred</h2>
        <p className="mt-2 text-red-300">{message}</p>
        <button
            onClick={onRetry}
            className="mt-6 px-6 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors"
        >
            Try Again
        </button>
    </div>
);


const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [parsedCvData, setParsedCvData] = useState<CVData | null>(null);
  const [jobMatches, setJobMatches] = useState<MatchResult[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  
  const handleAnalyze = useCallback(async (cvFile: File) => {
    setAppState(AppState.PARSING);
    setErrorMessage('');
    try {
      const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => {
            if (typeof reader.result !== 'string') {
              return reject(new Error('File could not be read.'));
            }
            resolve(reader.result.split(',')[1]);
          };
          reader.onerror = error => reject(error);
        });
      };

      const base64Data = await fileToBase64(cvFile);
      const cvPart = {
        inlineData: {
          data: base64Data,
          mimeType: cvFile.type
        }
      };
      
      const cvData = await parseCv(cvPart);
      setParsedCvData(cvData);
      setAppState(AppState.MATCHING);

      const matches = await scoreCvAgainstJobs(cvData, MOCK_JOBS);
      const sortedMatches = matches.sort((a, b) => b.matchScore - a.matchScore);
      setJobMatches(sortedMatches);

      setAppState(AppState.DISPLAYING_RESULTS);
    } catch (error) {
      console.error(error);
      setErrorMessage(error instanceof Error ? error.message : 'An unknown error occurred while processing the file.');
      setAppState(AppState.ERROR);
    }
  }, []);
  
  const handleRetry = () => {
    setAppState(AppState.IDLE);
    setParsedCvData(null);
    setJobMatches([]);
    setSelectedJobId(null);
    setErrorMessage('');
  };

  const transitions = useTransition(appState, {
      from: { opacity: 0, transform: 'translateY(20px)' },
      enter: { opacity: 1, transform: 'translateY(0px)' },
      leave: { opacity: 0, transform: 'translateY(-20px)', position: 'absolute' },
      config: { tension: 220, friction: 20 },
  });

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 md:p-8">
      <div className="relative container mx-auto max-w-7xl flex justify-center">
        {transitions((style, item) => {
          switch(item) {
            case AppState.IDLE:
              return (
                <animated.div style={style} className="w-full">
                  <CVUpload onAnalyze={handleAnalyze} appState={item}/>
                </animated.div>
              );
            case AppState.PARSING:
            case AppState.MATCHING:
              return (
                 <animated.div style={style} className="w-full flex justify-center">
                    <ProcessingIndicator appState={item} />
                 </animated.div>
              );
            case AppState.DISPLAYING_RESULTS:
                return (
                    <animated.div style={style} className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-1">
                            {parsedCvData && <CVPreview data={parsedCvData} />}
                        </div>
                        <div className="lg:col-span-2 space-y-6">
                            <h2 className="text-3xl font-bold text-gray-200">Top Job Matches</h2>
                            {jobMatches.map(match => (
                                <JobCard 
                                  key={match.job.id} 
                                  match={match}
                                  isSelected={selectedJobId === match.job.id}
                                  onViewSalary={setSelectedJobId} 
                                />
                            ))}
                            {selectedJobId && MOCK_SALARY_DATA[selectedJobId] && (
                                <div className="mt-8">
                                  <h3 className="text-2xl font-bold mb-4">Salary Forecast for {jobMatches.find(m => m.job.id === selectedJobId)?.job.title}</h3>
                                  <SalaryChart data={MOCK_SALARY_DATA[selectedJobId]}/>
                                </div>
                            )}
                        </div>
                    </animated.div>
                );
            case AppState.ERROR:
                return (
                  <animated.div style={style} className="w-full">
                    <ErrorDisplay message={errorMessage} onRetry={handleRetry} />
                  </animated.div>
                );
            default: return null;
          }
        })}
      </div>
    </div>
  );
};

export default App;