import React, {Component} from 'react'
import {
  StyleSheet,
  View,
  Dimensions,
  TouchableOpacity,
} from 'react-native'

import Display from "../../../core/Display"
const {width} = Dimensions.get('window')
import PropTypes from 'prop-types';
import util from "../../../core/util";
import TextView from "../../../component/TextView";

const wHeight = Dimensions.get('screen').height


export default class BottomPop extends Component {
  static defaultProps = {
    status: 'hidden',
    data: ['删除'],
    screenH: wHeight
  }
  props: {
    status: PropTypes.string,
    cancle: PropTypes.fun,
    data: PropTypes.array,
    handleOption: PropTypes.fun,
    screenH: PropTypes.number
  }

  constructor(props) {
    super(props)
    this.state = {}
  }

  render() {
    if (this.props.status === 'show') {
      return this.renderView()
    } else {
      return (<View></View>)
    }
  }

  // TODO: 循环绑定时间在节点上面，性能很差，一般来说需要使用事件监听
  renderView = () => {
    return (
      <View style={[styles.container, styles.positionAbsolute, {height: this.props.screenH}]}>
        <View style={[styles.card, styles.positionAbsolute]}>
          <View style={[styles.box]}>
            {
              this.props.data.map((item, key) => {
                return <TouchableOpacity onPress={() => this.props.handleOption(item)} key={key}>
                  <View style={styles.optionBox}>
                    <TextView style={styles.optionBoxFont}>
                      {item}
                    </TextView>
                  </View>
                </TouchableOpacity>
              })
            }
            <TouchableOpacity onPress={() => this.props.cancle()}>
              <View style={[styles.cancle]}>
                <TextView style={[styles.optionBoxFont, styles.cancleFont]}>
                  取消
                </TextView>
              </View>
            </TouchableOpacity>

          </View>
        </View>
      </View>
    )
  }
}

const styles = StyleSheet.create({
  positionAbsolute: {
    position: 'absolute',
    zIndex: 999
  },
  container: {
    width: '100%',
    top: 0,
    left: 0,
    backgroundColor: 'rgba(1, 1, 1, 0.8)'
  },
  card: {
    width: width,
    bottom: Display.w1(45),
    flexDirection: 'row',
    justifyContent: 'center'
  },
  box: {
    width: Display.w1(343),
    backgroundColor: 'white',
    borderRadius: Display.w1(10),
    overflow: 'hidden'
  },
  optionBox: {
    height: Display.w1(48),
    borderBottomWidth: Display.w1(2),
    borderBottomColor: 'rgb(246, 246, 246)',
    borderStyle: 'solid',
  },
  cancle: {
    borderTopWidth: Display.w1(3),
    borderTopColor: 'rgb(246, 246, 246)',
    borderStyle: 'solid',
    height: Display.w1(48),
  },
  optionBoxFont: {
    fontSize: util.displayFontSizeLock(16),
    textAlign: 'center',
    flex: 1,
    lineHeight: Display.w1(48),
  },
  cancleFont: {
    color: '#A0A0A0',
  }
})
