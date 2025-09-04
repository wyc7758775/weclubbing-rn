import React from 'react'
import {
  View, StyleSheet, Text, TouchableOpacity, DeviceEventEmitter
} from 'react-native'
import PropTypes from 'prop-types';

import NavView from "../../../../core/NavView"
import comStyles from "../../../../core/styles"
import Display from '../../../../core/Display'
import TextView from "../../../../component/TextView"
import constant from "../../../../core/constant"
import ScrollView from "../../../../component/scrollview"

import PageClientFlatList from '../../../../group/components/PageClientFlatList'


export default class ProductList extends NavView {
  constructor(props) {
    super(props)
    this.state = {
      isShowEmpty: false,
      isRefreshing: false,
      isSuccessAllData: false,
      isFlatList: false,
      currentData: [1, 2, 3, 4, 5, 6, 7, 9]
    }
    this.isFlatList = false
  }
  static defaultProps = {
    value: '',
    remindKeys: [],
    isShow: false,

    isFlatList: false
  }
  props: {
    value: PropTypes.string,
    remindKeys: PropTypes.array,
    isShow: PropTypes.bool,

    isFlatList: PropTypes.bool
  }
  /**
   * 高亮输入的关联字体，需要将得到的字符串转为数组再进行遍历并判断
   */
  render() {
    return (
      <View>
        { this.renderContentView() }
      </View>
    )
  }
  renderContentView = () => {
    const { isFlatList } = this.state
    return (
      <View>
        {
          this.state.currentData.map((item, index) => {
            return (
              <View key={index} style={{ backgroundColor: 'pink', marginBottom: 30, width: '100%', height: 80}}>
                <Text>{ item }</Text> 
              </View>
            )
          })
        }
      </View>
    )
  }
  itemView = (item, index) => {
    return (
      <View key={index} style={{marginVertical: 30, backgroundColor: 'pink', height: 80}}>
        <Text>{item}</Text>
      </View>
    )
  }
  componentDidMount = () => {
    this.listener = DeviceEventEmitter.addListener('isFlatList', this.pushData);
  }
  componentWillUnmount() {
    this.listener.remove()
  }
  pushData = () => {
    let tempArray = Array.from(this.state.currentData)
    tempArray.push(1)
    this.setState({
      currentData: tempArray
    }, () => {
      console.log(this.state.currentData)
    })
  }
  clientOnRefresh = () => {}
  getMoreClientList = () => {}



}
const curStyles = StyleSheet.create({
})
