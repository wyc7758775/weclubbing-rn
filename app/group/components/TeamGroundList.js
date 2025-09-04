import React, { Component } from 'react';
import {View, Text, FlatList, StyleSheet} from 'react-native';

import SelfClientsManageItem from './TeamGroundItem'

const testData = {
  headImg: 'https://facebook.github.io/react-native/docs/assets/favicon.png',
  conpany: '广西掌胜科技集团有限公司',
  tag: 1, // 1. 事业合伙人 2. 共享合伙人
  name: '我的昵称很长很长',
  clientNum: 900
}
let testArray = []
for(let i =0; i< 20; i++) {
  testArray.push(testData)
}


export default class TestPage extends Component{
  render() {
    return(
      <View style={styles.wrap}>
        <FlatList
          data={testArray}
          renderItem={({item}) =>
          <View style={{alignItems: 'center', marginBottom: 8}}>
            <TeamGroundItem groundData={item}></TeamGroundItem>
          </View>}
          />
      </View>
    )
  }
}
const styles = StyleSheet.create({
  wrap: {
    backgroundColor: "#f6f6f6",
    paddingTop: 12,
  },
})
