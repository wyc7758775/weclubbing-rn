import React from 'react'
import {StyleSheet, View, TouchableOpacity, Image} from "react-native"
import NavView from '../../../../core/NavView'

import TextView from '../../../../component/TextView'
import ArrowLeft from '../../../../component/ArrowLeft'
import styles from '../../../../core/styles'
import Display from '../../../../core/Display'
import press from "../../../../core/press"
import StatusBarAndroid from "../../../../component/StatusBarAndroid";
import StatusBar from "../../../../component/StatusBar";
import {filter365Name} from "../../../../core/util";
import constant from "../../../../core/constant";

export default class HeaderTitle extends NavView {
  constructor(props) {
    super(props)
    this.state = {
      showTitleColor: false,
    }
  }

  componentDidMount(): void {
    this.props.onRef(this)
  }

  setStatusColor = (show) => {
    this.setState({showTitleColor: show})
  }

  render() {
    const rightStyles = this.props.isShowRight ? {} : {opacity: 0}
    const rightView = <TouchableOpacity
      style={[styles.centerView, curStyles.rightBox, rightStyles]}
      onPress={this.props.showList}>
      <Image style={curStyles.rightImgBox} source={require('../../../../img/card/icon_top_more.png')}/>
    </TouchableOpacity>

    return (
      <View ref={this.props.headerRef} style={[curStyles.box]}>
        {
          this.state.showTitleColor ?
            <View style={{position: 'absolute'}}>
              <StatusBarAndroid isWhite={false}/>
              <StatusBar isWhite={false}/>
            </View> : null
        }

        <View style={[curStyles.card]}>
          <View style={{width: Display.w1(80)}}>
            {this.getBackView(this.props.handleBack)}
          </View>

          <TextView
            numberOfLines={1}
            style={[styles.fontDeep18, curStyles.nameBox]}>
            {filter365Name(this.props.name)}
          </TextView>

          {rightView}
        </View>
      </View>
    )
  }
}

const curStyles = StyleSheet.create({
  box: {
    opacity: 0,
    backgroundColor: "#fff",
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 2,
    height: Display.w1(76),
    width: constant.WINDOW.width
  },
  card: {
    marginTop: Display.w1(26),
    flexDirection: 'row',
    justifyContent: "space-between",
    alignItems: "center",
    width: '100%',
    paddingBottom: Display.w1(20)
  },
  nameBox: {
    maxWidth: Display.w1(215),
    fontWeight: '400'
  },
  leftBox: {
    padding: Display.w1(15), width: Display.w1(80)
  },
  rightBox: {
    width: Display.w1(80), padding: Display.w1(15)
  },
  rightImgBox: {
    width: Display.w1(24),
    height: Display.w1(24),
    tintColor: '#000'
  }
})
