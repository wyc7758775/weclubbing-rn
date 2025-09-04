/**
 * Created by ruby on 2017/8/28.
 * @description 腾讯互动直播渲染层
 * @copyright learnta inc.
 */
import  React, {PureComponent, PropTypes} from 'react'
import {
    findNodeHandle,
    requireNativeComponent,
    UIManager,
    View
} from 'react-native'

const RCTILivePushView = requireNativeComponent("LivePushView", ILivePushView);

export default class ILivePushView extends PureComponent {
    constructor() {
        super(...arguments);
        this.preView = () => {
            this.sendCommand("preView");
        };

        this.stopPreView = () => {
            //console.warn('startpush')
            this.sendCommand("stopPreView");
        };
        /*this.startPush = (roomId) => {
            this.sendCommand("startPush",[roomId]);
        };
        this.stopPush = () => {
            this.sendCommand("stopPush");
        };

        this.seekToTime = (time) => {
            this.sendCommand("seekToTime", [time]);
        };*/

    }

    sendCommand(command, params = []) {
        // UIManager.dispatchViewManagerCommand(findNodeHandle(this.refs.qqq), UIManager['LivePlayView'].Commands[command], params);
    }

    render() {
        return (
            <RCTILivePushView style={this.props.style} ref="qqq" onClick={this.props.onClick}/>
        )
    }
}

ILivePushView.propTypes = {
    ...View.propTypes
};


