import React, { useState } from 'react';
import { View, Text, Button } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function MotionQuestScreen() {
  const [status, setStatus] = useState('idle');
  const [session, setSession] = useState<any>(null);

  const pickAndUpload = async () => {
    setStatus('picking');
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Videos });
    if (res.canceled || !res.assets?.length) return;
    const video = res.assets[0];
    setStatus('uploading');
    const form = new FormData();
    form.append('video', { uri: video.uri, name: 'session.mp4', type: 'video/mp4' } as any);
    form.append('patientId', (global as any).patientId || '');
    form.append('exerciseType', 'squat');
    const r = await fetch('http://localhost:3000/api/motion/analyze', {
      method: 'POST',
      headers: { Authorization: `Bearer ${(global as any).accessToken || ''}` },
      body: form as any,
    });
    const json = await r.json();
    setSession(json.session);
    setStatus('done');
  };

  return (
    <View style={{ padding: 16 }}>
      <Text>MotionQuest</Text>
      <Button title="Upload Exercise Video" onPress={pickAndUpload} />
      <Text>Status: {status}</Text>
      {!!session && <Text>Accuracy: {session.accuracy}</Text>}
    </View>
  );
}

