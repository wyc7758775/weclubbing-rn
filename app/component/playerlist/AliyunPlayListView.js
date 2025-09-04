import React, { Component } from 'react';
import { findNodeHandle, requireNativeComponent, UIManager } from 'react-native';
const AliyunPlayerList = requireNativeComponent('AliyunPlayList', AliyunPlayListView);
export default class AliyunPlayListView extends Component {
    constructor() {
        super(...arguments);
        this.stop = () => {
            this.sendCommand("stop");
        };
        this.pause = () => {
            this.sendCommand("pause");
        };
        this.resume = () => {
            this.sendCommand("resume");
        };
        this.reset = () => {
            this.sendCommand("reset");
        };
        this.rePlay = () => {
            this.sendCommand("rePlay");
        };
        this.seekToTime = (time) => {
            this.sendCommand("seekToTime", [time]);
        };
        //添加资源
        this.addSource = (url,uid) => {
            this.sendCommand("addSource",[url,uid]);
        };

        //播放指定的视频
        this.moveTo = (uid) => {
            this.sendCommand("moveTo",[uid]);
        };

        //播放上一个视频
        this.moveToNext = () => {
            this.sendCommand("moveToNext");
        };

        //播放下一个视频
        this.moveToPrev = () => {
            this.sendCommand("moveToPrev");
        };

        this.releasePlayer = () => {
            this.sendCommand("releasePlayer");
        }
    }
    sendCommand(command, params = []) {
        UIManager.dispatchViewManagerCommand(findNodeHandle(this), UIManager['AliyunPlayList'].Commands[command], params);
    }
    render() {
        return <AliyunPlayerList {...this.props}/>;
    }
}
//# sourceMappingURL=AliyunPlayView.js.map
