export type KeyType = {
    pressedNote: boolean,
    noteKey: string,
    onPress: (key: string) => void;
    onRelease: (key: string) => void;
}