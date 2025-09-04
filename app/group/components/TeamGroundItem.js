import React, { Component } from 'react';
import Display from "../../core/Display";

import {
  View, Text, Button, StyleSheet, Image
} from 'react-native';
import util from "../../core/util";


// 1.人物头像
function HeadImg(data) {
  return (
    <View style={{marginLeft: 16, marginRight: 8}}>
      <Image
          style={{width: 40, height: 40, borderRadius: 4}}
          source={{uri: data.imgUri}}
        />
    </View>
  )
}
// 2. 公司名和标签
function ProfileTag(data) {
  return (
    <View>
      <Text style={ styles.companyFont }>
        { data.conpanyName }
      </Text>
      <View style={{ backgroundColor: "#f6f6f6", width: 70 }}>
        <Text style={styles.tagFont}>
          { data.tag === 1 ? '事业合伙人' : '共享合伙人' }
        </Text>
      </View>
    </View>
  )
}
class Preofile extends Component{
  constructor(props) {
    super(props);
    this.state = {
      headInfo: props.headInfo
    };
  }
  render() {
    return (
      <View style={styles.PreofileBox}>
        <View style={styles.flexRow}>
          <HeadImg imgUri={this.state.headInfo.headImg}></HeadImg>
          <ProfileTag conpanyName={this.state.headInfo.conpany} tag={this.state.headInfo.tag}></ProfileTag>
        </View>
        <View style={styles.suspendTag}>
          <Text style={{textAlign: 'center', lineHeight: 24, color: 'white'}}>
            科技
          </Text>
        </View>
      </View>
    )
  }
}
// 3. Tag的属性和名字
function InfoData (data) {
  return (
    <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
      <View style={styles.tagName}>
        <Text style={{color: 'rgb(73, 162, 250)', textAlign: 'center', lineHeight: 16}}>
          {data.title}
        </Text>
      </View>
      <View style={styles.tagValue}>
        <Text>
          { data.hasOwnProperty('name') ? data.name: data.clientNum }
        </Text>
      </View>
    </View>
  )
}
class BaseInfo extends Component{
  constructor(props) {
    super(props);
    this.state = {
      name: props.name,
      clientNum: props.clientNum
    };
  }
  render() {
    return (
      <View style={styles.BaseInfoBox}>
        <InfoData title={'我的名字'} name={this.state.name}></InfoData>
        <InfoData title={'我的客户'} clientNum={this.state.clientNum}></InfoData>
        
      </View>
    )
  }
}
export default class TestPage extends Component{
  constructor(props) {
    super(props);
    this.state = {
      groundData: props.groundData
    };
  }

  render() {
    return(
      <View style={styles.wrap}>
        <Preofile headInfo={this.state.groundData}></Preofile>
        <View style={styles.line}></View>
        <BaseInfo name={this.state.groundData.name} clientNum={this.state.groundData.clientNum}></BaseInfo>
      </View>      
    )
  }
}
const styles = StyleSheet.create({
  wrap: {
    width: Display.w1(343),
    height: 134,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'white'
  },
  PreofileBox: {
    flex: 1,
    color: 'white',
    position: 'relative',
  },
  line: {
    width: 311,
    height: 0,
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#eeeeee",
    marginLeft: 16
  },
  BaseInfoBox: {
    flex: 1,
    color: 'white',
    flexDirection: 'row'
  },
  flexRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center'
  },
  companyFont: {
    width: 168,
    height: 20,
    fontFamily: "PingFang SC",
    fontSize: util.displayFontSizeLock(14),
    color: "#000000",
  },
  tagFont: {    
    color: 'rgb(156, 156, 156)',
    fontSize: util.displayFontSizeLock(12),
    padding: 5
  },
  suspendTag: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 72,
    height: 24,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 0,
    backgroundColor: 'rgb(86, 205, 250)'
  },
  tagName: {
    width: 64,
    height: 16,
    borderRadius: 8,
    backgroundColor: "rgba(73, 162, 250, 0.1)",
    marginBottom: 2
  },
  tagValue: {
    height: 20,
    fontFamily: "PingFang SC",
    fontSize: util.displayFontSizeLock(14),
    color: "#37424d"
  }
})