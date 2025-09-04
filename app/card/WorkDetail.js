'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, TouchableOpacity, Image, Dimensions, FlatList, ListView, DeviceEventEmitter,} from 'react-native';

import styles from "../core/styles";
import NavView from '../core/NavView';
import ScrollView from "../component/scrollview";
import Display from "../core/Display";
import TextView from "../component/TextView";
import PropTypes from "prop-types";

import api from "../core/api";
import util from "../core/util";
import Sound from "react-native-sound";
import WordLimitTextAreas from "./WordLimitTextAreas";
import Toast from "react-native-root-toast";
import press from "../core/press";

import ImageCache from "../component/ImageCache";
import storage from "../core/storage";

/**
 * 商务名片详情
 * author lhf
 * date 2019.12.30 商务名片详情 tab 2
 * WorkCard 在使用
 */
class WorkDetail extends NavView {

  static defaultProps = {
    onPressRefresh: null,
    bShow: false,
    data: null,
    userId: null,
    addNoteCallBack: null,
    intro: '',
    currentTime: null
  };
  props: {
    onPressRefresh: PropTypes.func,
    bShow: PropTypes.bool,
    data: any,
    userId: any,
    addNoteCallBack: PropTypes.func,
    intro: PropTypes.string,
    currentTime: PropTypes.any
  };

  constructor(props) {
    super(props);
    this.ds = new ListView.DataSource({rowHasChanged: (r1, r2) => r1 !== r2});
    this.state = {
      privatecontent: '', // 私人订制内容 - 退出界面的话记录最后一次输入的内容
      switchStatus: 0,
      duration: 0,
      musiimg: require("../img/card/musimage.png"),
      isShowAll: false
    };
    this.renderRow = this.renderRow.bind(this);
    this.bShow = this.props.bShow;
  }

  componentDidMount() {
    this.setState({
      privatecontent: api.d.privateContent
    })
    if (this.props.data && this.props.data.id) {
      if (this.props.data.voiceUrl) {
        this.sound = new Sound(this.props.data.voiceUrl, null, err => {
          this.setState({duration: parseInt(this.sound.getDuration())});
        })
        this.sound.stop();
        this.sound.release();
      }
      storage.getItem(
        "cover" + this.props.data.id,
        (error, str) => {
          let data = null;
          try {
            data = JSON.parse(str);
          } catch (e) {
          }
          this.loadCover(data);
        }
      );
    }
  }

  componentWillUnmount() {
    if (this.whoosh) {
      this.whoosh.stop();
      this.whoosh.release();
    }
    this.time && clearTimeout(this.time)
    if (this.state.privatecontent) {
      api.save('privateContent', this.state.privatecontent)
    }
  }


  loadCover = (data) => {
    if (data != null && data != undefined) {
      this.setState({switchStatus: data});
    }
  }
  // 关联个人联系方式操作方法
  saveCover = (data) => {
    if (this.data && this.data.id) {
      storage.setItem(
        "cover" + this.data.id,
        JSON.stringify(data),
        (error) => {
        }
      );
    }
  }
  selectNodeModel = (data) => {
    if (this.WordLimitTextArea) {
      this.WordLimitTextArea.setContent(data.content);
    }
    this.setState({privatecontent: data.content}, () => {
      api.save('privateContent', this.state.privatecontent)
    })
  }

  //播放录音
  playSound(url) {
    if (this.whoosh) {
      this.whoosh.stop();
      this.whoosh.release();
    }
    if (url) {
      this.whoosh = new Sound(url, null, err => {
        if (err) {
          Toast.show("播放失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
        // this.whoosh.play(success => {
        //     this.whoosh.release();
        //     this.whoosh.stop();
        // })
        this._play();
      });

    }

  }

  // 播放录音
  _play = () => {
    this.whoosh.play();
    this.setState({musiimg: require("../img/card/musi_start.gif")})
    this.time = setInterval(() => {
      this.whoosh.getCurrentTime(seconds => {
        seconds = Math.ceil(seconds);
        if (seconds >= this.state.duration) {
          this.setState({musiimg: require("../img/card/musimage.png")})
        }
      })
    }, 1000)
  }
  _keyExtractor = (item, index) => {
    return item + index
  }

  //播放视频
  playvideo(url) {
    this.openView("AliyunPlayView", {url: url});
  }

  //提交私人订制 分享时用
  submitBlessing = () => {
    //贺卡祝福语
    var clerkStatus = util.clerkStatus(this.props.data);
    if (clerkStatus.accept) {
      if (this.state.privatecontent) {
        var paraming = {};
        paraming.clerkId = this.props.userId;
        paraming.content = this.state.privatecontent;
        paraming.title = "名片留言";
        api.clerk_share_mine_add(paraming, (status, resultCode, message, data) => {
          if (data) {
            //this.setState({privateid: data});
            if (this.props.addNoteCallBack) {
              this.props.addNoteCallBack({
                noteId: data,
                content: this.state.privatecontent,
                switchStatus: this.state.switchStatus
              });
            }
          }
        }, (status, resultCode, message, data) => {
          if (this.props.addNoteCallBack) {
            this.props.addNoteCallBack({
              noteId: data,
              content: this.state.privatecontent,
              switchStatus: this.state.switchStatus
            });
          }
        });
      } else {
        this.props.addNoteCallBack({
          noteId: null,
          content: this.state.privatecontent,
          switchStatus: this.state.switchStatus
        });
      }
    } else {
      this.props.addNoteCallBack({
        noteId: null,
        content: this.state.privatecontent,
        switchStatus: this.state.switchStatus
      });
    }

  }
  onpenimage = (data) => {
    this.openView("MediaPageView", {list: [data.item], index: 0})
  }

  // 返回cell
  renderRow(rowData) {
    //console.warn(rowData);
    return (
      <TouchableOpacity onPress={press.onPress(() => {
        this.onpenimage(rowData)
      })}>
        <View style={{
          width: Display.w1(155),
          height: Display.w1(155),
          marginLeft: Display.w1(5),
          marginTop: Display.w1(5),
          marginBottom: Display.w1(15),
          alignItems: 'center',
          borderRadius: 5,
          backgroundColor: "#27325f"
        }}>
          <ImageCache borderRadius={5}  width={Display.w1(155)} height={ Display.w1(155)}
                 source={api.toSource(rowData.item)}/>
        </View>
      </TouchableOpacity>
    );
  }

  //存入模板
  submitClerkNote = () => {
    var params = {};
    if (!this.props.data && this.props.data.id) {
      Toast.show("未绑定名片，请退出后再试", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
      return;
    }

    if (this.state.privatecontent == "" || this.state.privatecontent == null || this.state.privatecontent == undefined) {
      Toast.show("请填写留言信息，再保存模板", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
      return false;
    }
    params.content = this.state.privatecontent;
    params.title = "名片留言";
    params.clerkId = this.props.data.id;
    this.setState({status: "loading"});
    api.clerk_template_add(params, this.submitNoteSuccess, this.submitNoteError);

  }

  submitNoteSuccess = (status, resultCode, message, data) => {
    if (data) {
      api.clerk_template_get(data, this.clerkNoteSuccess, this.submitNoteError);
    }
    this.setState({status: "content"});
    Toast.show("存入模板成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
  }

  clerkNoteSuccess = (status, resultCode, message, data) => {
    if (data) {
      this.noteData = data;
    }
  }
  submitNoteError = (status, resultCode, message, data) => {
    this.setState({status: "content"});
    Toast.show("添加失败，" + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
  }
  //测量高度
  _onLayout = (e) => {
    const {getWrokDetailHeight} = this.props
    let {x, y, width, height} = e.nativeEvent.layout;
    this.screenH = height;
    getWrokDetailHeight && getWrokDetailHeight(height)
  }
  render = () => {
    if (!this.props.bShow) {
      return null;
    }
    if (!this.props.data) {
      return null;
    }
    var dataitem = this.props.data;
    var albumUrlList = [];
    if (this.props.data.albumUrlList && this.props.data.albumUrlList.length > 0) {
      try {
        albumUrlList = JSON.parse(this.props.data.albumUrlList);
      } catch (e) {
      }
    }
    if (this.props.data.albumUrl && this.props.data.albumUrl.length > 0) {
      try {
        albumUrlList = JSON.parse(this.props.data.albumUrl);
      } catch (e) {
      }
    }
    // 个性签名
    let signature = dataitem.signature


    //首先判断名片状态，再判断是否是自己名片
    var clerkStatus = util.clerkStatus(this.props.data);
    var showMine = clerkStatus.accept && api.d.user && api.d.user.id && this.props.data.userId && api.d.user.id == this.props.data.userId;
    return (
      <View onLayout={this._onLayout} style={{backgroundColor: "#F6F6F6"}}>
        <ScrollView style={[{paddingRight: Display.w1(15), paddingLeft: Display.w1(15)}]}>
          <View>
            {
              dataitem.voiceUrl ?
                <View style={[styles.line, styles.between, styles.middle, {
                  height: Display.w1(72),
                  padding: Display.w1(10),
                  borderRadius: Display.w1(8),
                  backgroundColor: "#ffffff",
                  marginTop:Display.w1(12)
                }]}>
                  <View style={[styles.line, styles.middle]}>
                    <View style={[styles.editLine, {
                      width: Display.w1(40),
                      height: Display.w1(40),
                      borderRadius: Display.w1(6),
                      borderStyle: "solid",
                      borderWidth: 2,
                      borderColor: "#ffffff",
                      overflow: 'hidden'
                    }]}>
                      <Image style={{width: Display.w1(40), height: Display.w1(40)}}
                             source={api.toSource(dataitem.headimg)}/>
                    </View>
                    <TextView style={{
                      color: '#37424D',
                      fontSize: 12,
                      fontWeight: 'bold',
                      marginLeft: Display.w1(12)
                    }}>语音介绍</TextView>
                  </View>
                  <TouchableOpacity onPress={press.onPress(() => {
                    this.playSound(dataitem.voiceUrl)
                  })} style={[styles.line, styles.middle, {marginRight: Display.w1(12)}]}>
                    <TextView style={[{
                      fontSize: 12,
                      color: '#A3A3A3'
                    }]}>{this.state.duration || this.props.currentTime}''</TextView>
                    <View
                      style={[styles.centerView,
                        {
                          backgroundColor: '#4996EF',
                          shadowColor: 'grey',
                          shadowRadius: 10,
                          shadowOpacity: 0.5,
                          // shadowOffset: { width: 20, height: 20 },
                          width: Display.w1(20),
                          height: Display.w1(20),
                          borderRadius: Display.w1(10),
                          marginLeft: Display.w1(8)
                        }]}>
                      <Image source={this.state.musiimg}
                             style={[styles.middle, {width: Display.w1(16), height: Display.w1(12)}]}/>
                    </View>
                  </TouchableOpacity>
                </View> : null
            }
            {
              signature ?
                <View style={{
                  backgroundColor: '#ffffff',
                  borderRadius: Display.w1(8),
                  padding: Display.w1(12),
                  marginTop: Display.w1(12)
                }}>
                  <TextView style={[styles.fontTitle16]}>个性签名</TextView>
                  <TextView style={[styles.fontDeep12, styles.marginTop12, {color: '#323232'}]}>{signature}</TextView>
                </View> : null
            }
            {
              showMine && false ?
                <View style={[{
                  backgroundColor: '#ffffff',
                  borderRadius: Display.w1(8),
                  padding: Display.w1(12),
                  marginTop: Display.w1(12)
                }]}>
                  <View style={[styles.line, styles.middle, styles.between]}>
                    <TextView style={[styles.fontTitle16]}>私人订制</TextView>
                    <View style={[styles.line, styles.middle]}>
                      <TouchableOpacity onPress={() => {
                        this.openView("MerchantClertNoteList", {
                          callback: this.selectNodeModel,
                          clerkId: this.props.data.id
                        })
                      }}>
                        <TextView style={[styles.fontWhite12, {color: '#36CFC9'}]}>模板选择</TextView>
                      </TouchableOpacity>
                      <View style={{
                        width: 0.5,
                        height: Display.w1(14),
                        backgroundColor: "#ffffff",
                        marginLeft: Display.w1(15),
                        marginRight: Display.w1(15)
                      }}/>
                      <TouchableOpacity onPress={this.submitClerkNote}>
                        <TextView style={[styles.fontWhite12, {color: global_mainColor.mainColor}]}>存入模板</TextView>
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View style={[styles.line, styles.middle, {
                    marginTop: Display.w1(10),
                    borderRadius: 5,
                    backgroundColor: "#ffffff"
                  }]}>
                    <WordLimitTextAreas
                      borderColor={'white'}
                      backgroundColor={'white'}
                      placeholderTextColor={'#D8D8D8'}
                      style={{color: "#323232", backgroundColor: "white", lineHeight: 18, marginBottom: 8}}
                      ref={(WordLimitTextArea) => {
                        this.WordLimitTextArea = WordLimitTextArea
                      }}
                      maxLength={140}
                      placeholderString={"请输入订制内容..."}
                      placeholderContent={this.state.privatecontent}
                      onPressChangeText={(text) => {
                        // this.state.privatecontent = text
                        this.setState({
                          privatecontent: text
                        })
                      }}/>
                  </View>
                </View> : null
            }
            {
              dataitem.videoUrl ?
                <View style={[{
                  backgroundColor: '#ffffff',
                  borderRadius: Display.w1(8),
                  padding: Display.w1(12)
                }, styles.marginTop12]}>
                  <TextView style={[styles.fontTitle16]}>视频介绍</TextView>
                  <View style={[styles.middle, {
                    marginTop: Display.w1(12),
                    borderRadius: 5,
                    backgroundColor: "#ffffff"
                  }]}>
                    <TouchableOpacity onPress={press.onPress(() => {
                      this.playvideo(dataitem.videoUrl)
                    })}>
                      <View style={[styles.editLine, {
                        width: Display.w1(310),
                        height: Display.w1(130),
                        borderRadius: Display.w1(10)
                      }]}>
                        <ImageCache width={Display.w1(310)} height={Display.w1(130)} resizeMode={'cover'}
                                    onErrorDefault={true} source={api.toSource(util.videoShotImg(dataitem.videoUrl))}
                                    borderBottomRightRadius={10} borderBottomLeftRadius={5}/>
                      </View>
                      <View
                        style={[styles.absolute, styles.centerView, {width: Display.w1(310), height: Display.w1(130)}]}>
                        <Image source={require('../img/huanxinIM/anchor_home_footage_audio.png')}
                               style={{width: Display.w1(40), height: Display.w1(40), tintColor: 'white'}}></Image>
                      </View>
                    </TouchableOpacity>
                    <TextView
                      style={[styles.fontWhite12, styles.top10, {
                        paddingBottom: Display.w1(10),
                        color: '#323232'
                      }]}>{dataitem.videoDesc}</TextView>
                  </View>
                </View> : null
            }
            {
              albumUrlList.length > 0 ?
                <View style={[{
                  backgroundColor: '#ffffff',
                  borderRadius: Display.w1(8),
                  padding: Display.w1(12)
                }, styles.marginTop12]}>
                  <TextView style={[styles.fontTitle16]}>图片介绍</TextView>
                  <View style={[styles.middle, {
                    paddingLeft: Display.w1(5),
                    paddingTop: Display.w1(10),
                    paddingRight: Display.w1(10),
                    paddingBottom: Display.w1(10),
                    marginTop: Display.w1(12),
                    borderRadius: 5,
                    backgroundColor: "#ffffff"
                  }]}>
                    <FlatList
                      renderItem={this.renderRow}
                      data={albumUrlList}
                      keyExtractor={this._keyExtractor}
                      numColumns={2}
                      horizontal={false}
                    />
                  </View>
                </View> : null
            }
            {
              this.enterpriseInfoView()
            }
          </View>
        </ScrollView>

      </View>
    );
  };
  // 企业介绍
  enterpriseInfoView = () => {
    const {intro, merchantBg, data} = this.props
    if (data.merchantType == '365') return null
    return (
      <View style={[{
        backgroundColor: "white",
        borderRadius: Display.w1(12),
        padding: Display.w1(12)
      }, styles.marginTop12, styles.middle]}>

        <TextView style={{
          fontSize: 16,
          color: "#37424D",
          fontWeight: 'bold',
          textAlign: 'left',
          width: Display.w1(320),
          marginBottom: Display.w1(12),
        }}>企业介绍</TextView>
        {
          merchantBg != null ?
            <ImageCache borderRadius={6} width={Display.w1(320)} height={Display.w1(180)} resizeMode={'cover'}
                        source={merchantBg}/> : null
        }
        {
          intro ? <TextView
            style={{fontSize: 14, color: "#37424D", marginTop: Display.w1(12)}}>{intro || '暂无'}</TextView> : null
        }
      </View>
    )

  }


}


export default WorkDetail;
