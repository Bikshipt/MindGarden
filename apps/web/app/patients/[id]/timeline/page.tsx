'use client';
import React, { useEffect, useState } from 'react';

export default function PatientTimelinePage({ params }: { params: { id: string } }) {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    fetch(`http://localhost:3000/api/patients/${params.id}/timeline`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}` },
    })
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null));
  }, [params.id]);

  return (
    <div style={{ padding: 24 }}>
      <h2>Patient Timeline</h2>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}

