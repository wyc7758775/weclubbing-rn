import React from 'react'
import { View, TouchableOpacity, Platform, BackHandler, Image, ActivityIndicator } from 'react-native'
import PropTypes from 'prop-types'
import Toast from "react-native-root-toast"

import NavView from '../../../../core/NavView'
import TextView from '../../../../component/TextView'
import WordLimitTextAreas from '../../../../card/WordLimitTextAreas'
import styles from '../../../../core/styles'
import util from '../../../../core/util'
import api from '../../../../core/api'
import Display from '../../../../core/Display'
import storage from '../../../../core/storage'
import signApi from '../../api/signApi'
import { addSignContext } from '../../../../card/detail/apis'
import { DeviceEventEmitter } from 'react-native'
import { getTitleOfShare } from './assets/utils'

export default class SignContext extends NavView {

  static props = {
    data: PropTypes.any,
    userId: PropTypes.string,
    addNoteCallBack: PropTypes.func,
    initDefaultSign: PropTypes.string
  }


  constructor(props) {
    super(props)
    this.state = {
      privatecontent: '', // 私人订制内容 - 退出界面的话记录最后一次输入的内容
      switchStatus: 0,
      initPrivateContext: '', // 初始化的签名值
      status: 'loading',
    }
    global.initPrivateContext = ''
    global.privateContent = ''
  }

  componentDidMount() {
    // this.getStoreTempText()
    this.apiGetSignContext()
    if (this.props.data.id) {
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
      )
    }
    this.listenSignContext = DeviceEventEmitter.addListener('listenSignContext', this.apiGetSignContext)
  }

  componentWillUnmount() {

    this.listenSignContext && this.listenSignContext.remove()
  }

  backHandler = () => {
    const { initPrivateContext, privatecontent } = this.state
    const currentRouterName = navigatorRef.state.nav.routes
    const currentRoutersLength = currentRouterName.length

    if (initPrivateContext === privatecontent || (currentRouterName[currentRoutersLength - 1].routeName !== 'WorkCard')) {
      return false
    }

    util.AlertDialog("提示", "是否保留当前编辑", async () => {
      await this.submitClerkNote()
      await IndexedDB.set('名片对应的默认模版', { value: this.state.privatecontent }, this.props.data.id)
      this.exitView()
    }, () => {
      this.exitView()
    }, '保留', '不保留')
    return true
  }

  // 通过接口获取最新的签名
  apiGetSignContext = async () => {
    try {
      const clerkId = this.props.clerkId || this.props.data.id

      const _result = await signApi.getLastSignContext(clerkId)

      const finalContext = this.props.initDefaultSign || _result.content || getTitleOfShare(this.props.data)
      this.setState({
        privatecontent: finalContext
      })
    } catch (e) {
      this.setState({
        privatecontent: getTitleOfShare(this.props.data)
      })
    } finally {
      this.setState({
        status: 'content'
      })
    }
  }

  // 获取缓冲的名片签名
  getStoreTempText = async () => {
    const _result = await IndexedDB.get({
      key: '名片对应的默认模版',
      callBackType: 'obj',
      id: this.props.data.id
    })
    global.privateContent = _result.value
    global.initPrivateContext = _result.value
    this.setState({
      privatecontent: _result.value,
      initPrivateContext: _result.value
    })
  }

  loadCover = (data) => {
    if (data != null && data != undefined) {
      this.setState({ switchStatus: data });
    }
  }


  // 获取名片列表的id集合
  getClerkListFilterId = async () => {
    const _result = await signApi.pageClerkListByClerkId()
    this.clerkIds = _result
    return Promise.resolve()
  }

  // 同步当前的签名到所有的名片详情中
  synSignContextToGlob = async () => {
    const { privatecontent } = this.state
    this.clerkIds && this.clerkIds.forEach(async (item) => {
      await IndexedDB.set('名片对应的默认模版', { value: privatecontent }, item)
    })
    return Promise.resolve()
  }

  submitBlessing = () => {
    const { userId } = this.props
    const { privatecontent } = this.state
    // 贺卡祝福语
    const clerkStatus = util.clerkStatus(this.props.data);
    if (clerkStatus.accept) {
      if (privatecontent) {
        const paraming = {
          clerkId: userId,
          content: privatecontent,
          title: "名片留言",
        }
        api.clerk_share_mine_add(paraming, (status, resultCode, message, data) => {
          if (data) {
            if (this.props.addNoteCallBack) {
              this.props.addNoteCallBack({ noteId: data, content: this.state.privatecontent, switchStatus: this.state.switchStatus });
            }
          }
        }, (status, resultCode, message, data) => {
          if (this.props.addNoteCallBack) {
            this.props.addNoteCallBack({ noteId: data, content: this.state.privatecontent, switchStatus: this.state.switchStatus });
          }
        })
      } else {
        this.props.addNoteCallBack({ noteId: null, content: this.state.privatecontent, switchStatus: this.state.switchStatus });
      }
    } else {
      this.props.addNoteCallBack({ noteId: null, content: this.state.privatecontent, switchStatus: this.state.switchStatus });
    }
  }

  confirmDel = async () => {
    this.addType = 'public'
    try {
      await this.getClerkListFilterId()
      await this.synSignContextToGlob()
      this.getStoreTempText()
      this.submitClerkNote()
    } catch (e) { }
  }

  cancelBack = () => {
    this.addType = 'private'
    this.submitClerkNote()
  }

  submitClerkNote = async () => {
    const { privatecontent } = this.state
    const { data } = this.props

    if (!this.props.data && this.props.data.id) {
      Toast.show("未绑定名片，请退出后再试", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
      return;
    }

    if (!privatecontent) {
      Toast.show("请填写留言信息，再保存模板", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
      return false;
    }

    try {
      const params = {
        content: privatecontent,
        title: privatecontent,
        clerkId: data.id,
        type: this.addType || 'private'
      }
      await addSignContext(params)
      Toast.show("添加成功", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
      return Promise.resolve()
    } catch (e) {
      Toast.show(e, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
    } finally {
      this.setState({ status: "content" })
    }
  }

  submitNoteSuccess = (status, resultCode, message, data) => {
    if (data) {
      api.clerk_template_get(data, this.clerkNoteSuccess, this.submitNoteError);
    }
    this.setState({ status: "content" });
    Toast.show("存入模板成功", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
  }

  clerkNoteSuccess = (status, resultCode, message, data) => {
    if (data) {
      this.noteData = data;
    }
  }
  submitNoteError = (status, resultCode, message, data) => {
    this.setState({ status: "content" });
    Toast.show("添加失败，" + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
  }

  selectNodeModel = (data) => {
    if (this.WordLimitTextArea) {
      this.WordLimitTextArea.setContent(data.content)
    }
    global.privateContent = data.content
    global.initPrivateContext = data.content
    this.setState({ privatecontent: data.content, initPrivateContext: data.content })
  }

  // 判断是否是自己的名片
  isShowMine = () => {
    const { data } = this.props

    return api.d.user && api.d.user.id && (api.d.user.id === data.userId)
  }

  containerView = () => {
    const { privatecontent, status } = this.state
    if (status === 'loading') {
      return <View style={[styles.center, styles.flex, { height: Display.w1(50) }]}>
        <ActivityIndicator size="small" color="#888888" /></View>
    }
    return (
      <View style={[styles.line, { backgroundColor: '#fff', minHeight: Display.w1(50), paddingHorizontal: Display.w1(12), paddingBottom: Display.w1(12) }]}>
        <TextView style={{ lineHeight: Display.w1(20) }}>
          {privatecontent}
        </TextView>
      </View>
    )
  }

  render() {
    const { data } = this.props
    const isAccept = util.clerkStatus(data)
    if (!isAccept) return <View />

    return (
      <TouchableOpacity
        onPress={() => {
          if (!this.isShowMine()) return
          this.props.removeEventListoenner && this.props.removeEventListoenner() // 不知道啥玩意儿，在哪里用到，咱也不敢删
          this.openView("MerchantClertNoteList", { callback: this.selectNodeModel, clerkId: data.id, clerkData: data })
        }}
        style={[
          {
            width: Display.w1(345),
            marginLeft: Display.w1(15),
            marginRight: Display.w1(15),
            backgroundColor: '#ffffff',
            borderRadius: Display.w1(8),
            overflow: 'hidden',
            marginBottom: Display.w1(12)
          }]}>

        <View style={[styles.line, styles.middle, styles.between, { padding: Display.w1(12) }]}>
          <TextView style={[styles.fontTitle16]}>名片签名</TextView>
          {
            this.isShowMine() ?
              <Image resizeMode={'cover'} style={{ width: Display.w1(16), height: Display.w1(16) }} source={require("../../../../img/card/icon_edit.png")} /> : null
          }
        </View>
        {this.containerView()}

      </TouchableOpacity>
    )
  }
}
