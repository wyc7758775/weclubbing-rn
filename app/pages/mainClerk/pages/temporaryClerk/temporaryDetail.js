import React from 'react'
import { View, Image, DeviceEventEmitter } from 'react-native'
import NavView from '../../../../core/NavView'
import TitleBar from "../../../../component/TitleBar"
import Display from '../../../../core/Display'
import styles from '../../../../core/styles'
import TextView from '../../../../component/TextView'
import api from '../../../../core/api'
import { TouchableOpacity } from 'react-native'
import curStyles from './css/temporaryDetail_styles'
import ShareModule from '../../../../component//shareModule'
import TemporaryDetailControler from './temporaryDetail_controler'

export default class TemporaryDetail extends NavView {
  constructor(props) {
    super(props)
    this.clerkInfo = this.props.navigation.state.params
    const { name, phone, headimg, wx, company, addr, position } = this.clerkInfo
    this.state = {
      name, phone, headimg, wx, company, addr, position
    }
  }

  componentDidMount() {
    this.editeSuccess = DeviceEventEmitter.addListener('editeTemporaryClerkInfoSuccess', (data) => {
      this.clerkInfo = data
      const { name, phone, headimg, wx, company, addr, position } = data
      this.setState({
        name, phone, headimg, wx, company, addr, position
      })
    })
  }
  componentWillUnmount() {
    this.editeSuccess && this.editeSuccess.remove()
  }

  shareClerk = () => {
    this.shareModuleHandle && this.shareModuleHandle.mainHandle()
  }


  // nav title
  _titleView = () => {
    const { name } = this.clerkInfo
    return <TitleBar
      leftView={this.getBackView('bgWhite')}
      titleColor={'#fff'}
      titleView={name}
      backgroundColor={global_mainColor.mainColor}
    />
  }

  // 背景图
  _backgroundImageView = () => {
    return <View style={curStyles.bgBox}>
    </View>
  }
  
  // 名片card
  _cardView = () => {
    const { name, phone, headimg, wx, company, addr, position } = this.state
    return <View style={[curStyles.card]}>
      <View style={[styles.line, styles.middle]}>
        <View style={[curStyles.imgBox, styles.relative]}>
          {
            !headimg ?
              <Image style={[curStyles.imgBox]} source={require('../../../../img/clerk/defalytTemporary.png')} /> :
              <Image style={[curStyles.imgBox]} source={api.toSource(headimg)} />
          }
        </View>
        <View style={[styles.between, { marginLeft: Display.w1(12) }, styles.flex]}>
          <TextView style={[curStyles.nameFont]}>{name}</TextView>
          <TextView style={[curStyles.adressFont]}>电话：{phone}</TextView>
          <TextView style={[curStyles.adressFont]}>微信：{wx || '---'}</TextView>
        </View>
      </View>
      <TextView style={[curStyles.positionFont]}>{position}</TextView>
      <TextView style={[curStyles.companyFont]}>公司：{company}</TextView>
      <TextView style={[curStyles.adressFont]}>地址：{addr}</TextView>
    </View>
  }

  // 下面的按钮
  _handleOptionView = () => {
    return <View style={[styles.line, curStyles.bottomCard]}>
      <TouchableOpacity style={[curStyles.bottomBox, styles.centerView, styles.line]} onPress={() => TemporaryDetailControler.navRouterEdite(this.clerkInfo)}>
        <Image resizeMode={'stretch'} style={curStyles.iconBox} source={require('../../../../img/clerk/iconEdit.png')}/>
        <View style={{width: Display.w1(8)}}></View>
        <TextView>编辑名片</TextView>
      </TouchableOpacity>
      <TouchableOpacity onPress={this.shareClerk} style={[curStyles.bottomBox, styles.centerView, styles.line]}>
        <Image resizeMode={'stretch'} style={curStyles.iconBox} source={require('../../../../img/clerk/iconShare.png')}/>
        <View style={{width: Display.w1(8)}}></View>
        <TextView>分享名片</TextView>
      </TouchableOpacity>
    </View>
  }

  _shareModule = () => {
    return <ShareModule
      ref={(ref) => this.shareModuleHandle = ref}
      userId={api.d.user.id}
      type={'temporaryClerk'}
      titleString={this.clerkInfo && this.clerkInfo.name || '名片'}
      descriptionString={this.clerkInfo && this.clerkInfo.company || '名片'}
      imgUrl={this.clerkInfo && this.clerkInfo.headimg || ''}
      isShow={false}
      data={this.clerkInfo}
    />
  }

  render() {
    return (
      <React.Fragment>
        {/* 导航栏 */}
        {this._titleView()}
        {/* 背景圆弧 */}
        {this._backgroundImageView()}
        {/* 卡片主要内容 */}
        {this._cardView()}
        {/* 编辑和分享 */}
        {this._handleOptionView()}
        {/* 分享模块 */}
        {this._shareModule()}
      </React.Fragment>
    )
  }
}

