import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { palette, radii, space } from '@/constants/tokens';
import { submitDocuments, uploadDocument, type PickedFile } from '@/data/session';

/** What a shop must send before review. `required` ones block the submit button. */
const slots = [
  { kind: 'id-proof', label: 'Owner ID proof', hint: 'Aadhaar, PAN or passport', required: true },
  { kind: 'shop-licence', label: 'Shop licence', hint: 'Trade or Shop & Establishment licence', required: true },
  { kind: 'gst-certificate', label: 'GST certificate', hint: 'If you are registered', required: false },
];

export function DocumentsForm() {
  const [picked, setPicked] = useState<Record<string, PickedFile>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(kind: string) {
    setError(null);
    const result = await DocumentPicker.getDocumentAsync({
      type: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (asset.size && asset.size > 5 * 1024 * 1024) return setError('That file is over 5 MB. Choose a smaller one.');
    setPicked((p) => ({
      ...p,
      [kind]: { uri: asset.uri, name: asset.name, mimeType: asset.mimeType ?? 'application/octet-stream', file: asset.file },
    }));
  }

  const ready = slots.every((s) => !s.required || picked[s.kind]);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const documents = [];
      for (const slot of slots) {
        const file = picked[slot.kind];
        if (file) documents.push({ kind: slot.kind, url: await uploadDocument(file) });
      }
      await submitDocuments(documents);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not upload. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <AppText variant="h2">Step 2 of 2: your documents</AppText>
      <AppText variant="body" color="textMuted">
        JPG, PNG, WebP or PDF, up to 5 MB each.
      </AppText>
      {slots.map((slot) => (
        <View key={slot.kind} style={styles.slot}>
          <AppText variant="label">
            {slot.label}
            {slot.required ? '' : ' (optional)'}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {picked[slot.kind]?.name ?? slot.hint}
          </AppText>
          <Button
            label={picked[slot.kind] ? 'Choose a different file' : 'Choose file'}
            variant="secondary"
            onPress={() => void pick(slot.kind)}
            disabled={busy}
          />
        </View>
      ))}
      {error ? (
        <AppText variant="caption" color="danger" accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
      <Button label="Submit for review" onPress={() => void submit()} loading={busy} disabled={!ready} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.md },
  slot: {
    backgroundColor: palette.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: palette.border,
    padding: space.md,
    gap: space.xs,
  },
});
