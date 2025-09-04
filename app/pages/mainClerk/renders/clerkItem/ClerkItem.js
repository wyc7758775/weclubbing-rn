import React from 'react'
import { ImageBackground } from 'react-native';
import AnimationSwitchover from '../../../../component/animationSwitchover';
import NavView from '../../../../core/NavView';
import Contianer from './Contianer'

// ClerkItem -> 数据获取、数据处理
// baseInfo -> fn
// bottomButton -> fn

export default class ClerkItemView extends NavView {
    
        

    render() {
        <AnimationSwitchover isStart={true}>
            <Contianer />
        </AnimationSwitchover>
    }
}