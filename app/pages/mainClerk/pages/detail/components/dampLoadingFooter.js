import React from 'react'
import {Animated, Text, DeviceEventEmitter} from 'react-native'
 
export default DampLoadingFooter extends React.Component<FooterPropType, FooterStateType> {
  constructor(props) {
    super(props)
    this.state = {
      status: props.allLoaded
    }
  }

  render() {
    return <View></View>
  }
}

export type FooterStatus =
  | 'waiting'
  | 'dragging'
  | 'draggingEnough'
  | 'draggingCancel'
  | 'loading'
  | 'rebound'
  | 'allLoaded';

interface FooterPropType {
  offset?: Animated.Value;
  maxHeight?: number;
  allLoaded?: boolean;
  bottomOffset?: number;
}

interface FooterStateType {
  status?: FooterStatus;
}
