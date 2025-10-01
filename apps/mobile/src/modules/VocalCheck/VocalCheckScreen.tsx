import React, { useRef, useState } from 'react';
import { View, Text, Button } from 'react-native';
import { Audio } from 'expo-av';

export default function VocalCheckScreen() {
  const recordingRef = useRef<Audio.Recording | null>(null);
  const [status, setStatus] = useState<string>('idle');
  const [result, setResult] = useState<any>(null);

  const start = async () => {
    setStatus('recording');
    await Audio.requestPermissionsAsync();
    await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
    const recording = new Audio.Recording();
    await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    await recording.startAsync();
    recordingRef.current = recording;
  };

  const stop = async () => {
    setStatus('processing');
    const rec = recordingRef.current;
    if (!rec) return;
    await rec.stopAndUnloadAsync();
    const uri = rec.getURI();
    if (!uri) return;
    const form = new FormData();
    form.append('audio', { uri, name: 'sample.m4a', type: 'audio/m4a' } as any);
    form.append('patientId', (global as any).patientId || '');
    const res = await fetch('http://localhost:3000/api/voice/analyze', {
      method: 'POST',
      headers: { Authorization: `Bearer ${(global as any).accessToken || ''}` },
      body: form as any,
    });
    const json = await res.json();
    setResult(json);
    setStatus('done');
  };

  return (
    <View style={{ padding: 16 }}>
      <Text>VocalCheck</Text>
      <Button title="Start" onPress={start} />
      <Button title="Stop & Analyze" onPress={stop} />
      <Text>Status: {status}</Text>
      {!!result && <Text testID="analysis-result">Risk: {result?.analysis?.parkinsons_risk ?? '-'}</Text>}
    </View>
  );
}

