import {Platform} from "react-native";


export const captureConfig = () => {

    if (Platform.OS === 'ios') {
        return {
            format: "png",
            quality: 0.8,
            result: "tmpfile",
            width: 200,
            height: 160,
            snapshotContentContainer: false,
        }
    }

    return {
        format: "png",
        quality: 0,
        result: "tmpfile",
        width: 200,
        height: 160,
        snapshotContentContainer: false,
    }
}
k k

