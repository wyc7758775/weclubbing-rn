import React from 'react'
import { View, ScrollView, StyleSheet } from 'react-native'
import NavView from '../../../../core/NavView'
import TitleBar from "../../../../component/TitleBar"
import Field from './components/Field'
import Display from '../../../../core/Display'
import ImageEditor from '../../../../component/ImageEditor'
import api from '../../../../core/api'
import TextView from '../../../../component/TextView'
import styles from '../../../../core/styles'
import MerchantAddressView from "../../../../merchantCheckin/moduleView/MerchantAddressView";
import ButtonSubmit from '../../../../component/ButtonSubmit'
import PopMerchantClerk from '../../../../card/edite/components/popMerhcantClerk'
import ShareModule from '../../../../component//shareModule'
import MultiView from '../../../../component/multiview'

import temporaryClerkEdite_controler from './temporaryClerkEdite_controler'

export default class TemporaryEdite extends NavView {
  constructor(props) {
    super(props)
    this.clerkInfo = this.props.navigation.state.params
    const { id, headimg, name, phone, wx, company, position, addr, routerKey = 'TemporaryDetail' } = this.clerkInfo
    this.state = {
      id,
      headimg,
      name,
      phone,
      wx,
      company,
      position,
      addr,
      fontRouterKey: routerKey,
      visible: false,
      status: 'centent'
    }
  }

  componentDidMount() {
    this._checkPhone()
  }

  _checkPhone = async () => {
    const { phone, fontRouterKey } = this.state
    if (!phone || fontRouterKey === 'TemporaryDetail') return
    const _result = await temporaryClerkEdite_controler.checkHasPhone({ phone })
    if (Number(_result) > 0) {
      this.setState({
        visible: true
      })
    }
  }

  // 保存头像路径
  _editHeadImg = (key, data) => {
    const s = {}
    s[key] = data;
    this.setState(s)
  }

  _titleView = () => {
    return <TitleBar
      leftView={this.getBackView()}
      titleView={'临时名片编辑'}
    />
  }

  headImgView = (headimg) => {
    return (
      <View style={[styles.line, styles.centerView, { width: Display.w1(97) }]}>
        <TextView style={{ color: '#ABB1B8', fontSize: 14, marginRight: Display.w1(8) }}>点击修改</TextView>
        <ImageEditor
          width={36}
          height={36}
          showAdd={true}
          showDelete={false}
          source={api.toSource(headimg)} data="headimg"
          onSave={this._editHeadImg}
          upload={api.uploadFile}
          miniSize={10 * 1024}
          miniWidth={300}
          uploadPath="merchant/clert" imageWidth={Display.w(300)}
          imageHeight={Display.w(300)} />
      </View>
    )
  }

  _addressView = () => {
    const { fontRouterKey } = this.state
    if (fontRouterKey === 'TemporaryDetail') {
      return (
        <Field
          icon={require('../../../../img/clerk/icon_position_1.png')}
          title={'公司地址'} value={this.state.addr}
          onChangeText={(addr) => {
            this.setState({ addr })
          }} />
      )
    }
    const currentAddr = { ...{ addr: this.state.addr || '', id: 0, lng: 0, lat: 0 } }
    return <MerchantAddressView
      data={currentAddr}
      title={'公司地址'}
      isRequest={true}
      isTemporaryClerk={true}
      ref={(ref) => {
        this.addressRef = ref
      }}
    />
  }

  _submit = async (fun, isShare) => {
    let finalAddr = this.state.addr
    this.setState({
      status: 'loadding'
    })
    try {
      if (this.addressRef && this.state.fontRouterKey !== 'TemporaryDetail') {
        const { lng, lat, addr, province, city, district } = this.addressRef.getData()
        const currentAddr = addr || `${province || ''}${city || ''}${district || ''}`
        if (currentAddr !== this.state.addr) {
          finalAddr = currentAddr
        }
      }
      const _result = await fun({ ...this.state, addr: finalAddr })
      console.warn('_result:', _result)
      this.setState({
        status: 'content'
      })
      // isShare && isShare === '分享' && this.shareModuleHandle && this.shareModuleHandle.mainHandle() // 莫名其妙的不给在这里分享出去
      isShare && isShare === '分享' && this.changeView('TemporaryDetail', { ...this.state, addr: finalAddr, ..._result })
    } catch (e) {
      console.warn(e)
      this.setState({
        status: 'content'
      })
    }
  }

  _bottomButtonView = () => {
    const { fontRouterKey } = this.state
    if (fontRouterKey === 'TemporaryDetail') {
      return (
        <ButtonSubmit onPress={() => {
          this._submit(temporaryClerkEdite_controler.editeClerk)
        }} label={'确认提交'} />
      )
    } else if (fontRouterKey === 'TemporaryClerkAdd') {
      return (
        <View style={[styles.line, styles.middle, styles.around]}>
          <ButtonSubmit
            backgroundColor={'#fff'}
            textColor={global_mainColor.textBlack}
            borderColor={global_mainColor.textBlack}
            type={'middle'} onPress={() => {
              this.exitView()
            }} label={'重新拍照'} />
          <ButtonSubmit
            type={'middle'}
            onPress={() => {
              this._submit(temporaryClerkEdite_controler.addClerk, '分享')
            }} label={'保存并分享'} />
        </View>
      )
    }
  }

  _popTipView = () => {
    return <PopMerchantClerk
      visible={this.state.visible}
      title={'覆盖临时名片'}
      handleClose={this.exitView}
      tipName={' '}
      handleComfire={() => this.setState({ visible: false })}
      subName={'您扫描的名片手机号码与已保存临时名片相同，保存后将覆盖原有临时名片'} />
  }

  _shareModule = () => {
    return <ShareModule
      ref={(ref) => this.shareModuleHandle = ref}
      userId={api.d.user.id}
      type={'temporaryClerk'}
      titleString={this.clerkInfo && this.clerkInfo.name || '名片'}
      descriptionString={this.clerkInfo && this.clerkInfo.company || '名片'}
      imgUrl={this.state.headimg || ''}
      isShow={false}
      data={this.clerkInfo}
    />
  }

  _renderContentView = () => {
    const {
      name,
      phone,
      wx,
      company,
      position,
      headimg
    } = this.state
    return <React.Fragment>
      {this._titleView()}
      <ScrollView>
        <View style={[curStyles.card]}>
          <Field
            icon={require('../../../../img/clerk/icon_manager-head.png')}
            title={'头像'} rightView={() => this.headImgView(headimg)}
          />
          <Field
            icon={require('../../../../img/clerk/icon_manager-name.png')}
            title={'姓名'} value={name}
            onChangeText={(name) => {
              this.setState({ name })
            }} />
          <Field
            keyboardType={'numeric'}
            icon={require('../../../../img/clerk/dianhua.png')}
            title={'电话'} value={phone}
            onChangeText={(phone) => {
              this.setState({ phone })
            }} />
          <Field
            icon={require('../../../../img/clerk/icon_call_1.png')}
            title={'微信'} value={wx}
            isRequest={false}
            onChangeText={(wx) => {
              this.setState({ wx })
            }} />
        </View>
        <View style={[curStyles.card]}>
          <Field
            icon={require('../../../../img/clerk/icon_company.png')}
            title={'公司'} value={company}
            onChangeText={(company) => {
              this.setState({ company })
            }} />
          <Field
            icon={require('../../../../img/clerk/icon_position_1.png')}
            title={'职位'} value={position}
            onChangeText={(position) => {
              this.setState({ position })
            }} />
          {this._addressView()}
        </View>
        <View style={{ height: Display.w1(50) }}></View>
        {this._bottomButtonView()}
        <View style={{ height: Display.w1(50) }}></View>
        {this._popTipView()}
        {this._shareModule()}
      </ScrollView>
    </React.Fragment>
  }
  render() {
    return (
      <MultiView status={this.state.status} renderContentView={this._renderContentView} />
    )
  }
}

const curStyles = StyleSheet.create({
  card: {
    marginHorizontal: Display.w1(16),
    borderRadius: Display.w1(12),
    backgroundColor: '#fff',
    marginTop: Display.w1(12)
  }
})