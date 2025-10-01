import React, { useState } from 'react';
import { View, Text, Button } from 'react-native';

export default function PharmaTrustScreen() {
  const [result, setResult] = useState<any>(null);
  const verify = async () => {
    const res = await fetch('http://localhost:3000/api/medication/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${(global as any).accessToken || ''}` },
      body: JSON.stringify({ qr: 'DEMO-QR' }),
    });
    const json = await res.json();
    setResult(json);
  };
  return (
    <View style={{ padding: 16 }}>
      <Text>PharmaTrust</Text>
      <Button title="Verify Medication" onPress={verify} />
      {!!result && <Text>Verified: {String(result.verified)} ({result.authenticityScore})</Text>}
    </View>
  );
}

