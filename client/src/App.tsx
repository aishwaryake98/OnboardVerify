function App() {
  return (
    <div style={{padding: '32px', fontFamily: 'Arial, sans-serif'}}>
      <h1 style={{fontSize: '24px', fontWeight: 'bold', marginBottom: '16px', color: '#333'}}>
        Document Verification System
      </h1>
      <p style={{marginBottom: '16px', color: '#666'}}>
        ✓ Application is working!
      </p>
      <div style={{padding: '16px', backgroundColor: '#f0f0f0', borderRadius: '8px'}}>
        <h2 style={{fontSize: '18px', marginBottom: '8px'}}>Features Available:</h2>
        <ul style={{margin: 0, paddingLeft: '20px'}}>
          <li>Photo upload with AI verification</li>
          <li>Date format: DD-MM-YYYY (e.g., 22-03-1998)</li>
          <li>Email/Mobile OTP verification</li>
        </ul>
      </div>
    </div>
  );
}

export default App;
