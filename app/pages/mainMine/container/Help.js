import React from 'react'

import Cell from '../design/Cell'
import { HELP_CENTER } from '../assets/contants'
import TextView from '../../../component/TextView'
import Display from '../../../core/Display'
import ColumnCell from '../design/ColumnCell'

const HelpModule = (props) => {
  const { navRouter, merchantData, otherReaPoint } = props.data

  if (!merchantData.myHelp) return null
  const { protocal, renew, search, service, ticket, checkout } = merchantData.myHelp
  const defaultArray = [renew, service, search, protocal, ticket, checkout] // 和contants中icon一一对应


  function packRed(targetIconArray) {
    targetIconArray.forEach(element => {
      if (element.name === '企业续费') {
        element.redNum = otherReaPoint['红点-企业续费']
        element.redView = <TextView style={{ fontSize: 10, color: 'white' }}>续费</TextView>
      }
    })

    return targetIconArray
  }

  function getIconArray(data, targetIconArray) {
    const filterResult = targetIconArray.filter((item, index, array) => {
      if (data[index]) {
        return true
      }
    })

    return filterResult
  }


  // 获取到最终的样式，看看使用那几个
  function getHandelIcon() {
    let packRedIcons = getIconArray(defaultArray, packRed(HELP_CENTER))

    return {
      iconsLength: packRedIcons.length,
      data: [
        packRedIcons.slice(0, 4),
        packRedIcons.slice(4)
      ]
    }
  }

  function ContentView() {
    const iconsLength = getHandelIcon().iconsLength

    if (iconsLength > 4) {
      const IconArray = getHandelIcon().data
      return (
        <ColumnCell
          titleName={'帮助中心'}
          iconArray={IconArray}
          iconNavRouter={navRouter}
          isShowLineView={false}
        />
      )
    } else {
      const IconArray = getHandelIcon().data[0]
      return (
        <Cell
          itemSliceNum={IconArray.length}
          titleName={'帮助中心'}
          iconArray={IconArray}
          iconNavRouter={navRouter}
          paddingTop={true}
        />
      )
    }
  }

  return ContentView()
}


export default HelpModule