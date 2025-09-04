import React, { Component } from 'react';
import { findNodeHandle, requireNativeComponent, UIManager } from 'react-native';
const AliyunPlayListSecond = requireNativeComponent('AliyunPlayListSecond', AliyunPlayListSecondView);
export default class AliyunPlayListSecondView extends Component {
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
    }
    sendCommand(command, params = []) {
        UIManager.dispatchViewManagerCommand(findNodeHandle(this), UIManager['AliyunPlayListSecond'].Commands[command], params);
    }
    render() {
        return <AliyunPlayListSecond {...this.props}/>;
    }
}
//# sourceMappingURL=AliyunPlayView.js.map