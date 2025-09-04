import {StyleSheet} from 'react-native'
import contants from '../../../../../core/constant'
import util from '../../../../../core/util'
import Display from '../../../../../core/Display'

const curStyles = StyleSheet.create({
  titleBar: {
    backgroundColor: global_mainColor.mainColor
  },
  bgBox: {
    backgroundColor: global_mainColor.mainColor,
    width: Display.w1(420),
    height: Display.w1(420),
    borderRadius: Display.w1(210),
    position: 'absolute',
    top: -Display.w1(220),
    left: -(Display.w1(420) - contants.WINDOW.width)/2,
    zIndex: -1
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: Display.w1(12),
    marginHorizontal: Display.w1(12),
    paddingHorizontal: Display.w1(12),
    paddingVertical: Display.w1(16),
    marginTop: Display.w1(16)
  },
  imgBox: {
    width: Display.w1(68),
    height: Display.w1(68),
    borderRadius: Display.w1(12),
    backgroundColor: '#f8f8f8',
    overflow: 'hidden'
  },
  positionFont: {
    fontSize: util.displayFontSizeLock(15),
    color: '#27292B',
    marginVertical: Display.w1(16)
  },
  companyFont: {
    fontSize: util.displayFontSizeLock(12),
    color: '#27292B'
  },
  adressFont: {
    fontSize: util.displayFontSizeLock(12),
    color: '#27292B'
  },
  nameFont: {
    fontSize: util.displayFontSizeLock(20),
    color: '#27292B'
  },
  bottomBox: {
    flex: 1
  },
  bottomBox: {
    height: Display.w1(82),
    backgroundColor: '#fff',
    flex: 1
  },
  bottomCard: {
    marginHorizontal: Display.w1(16),
    marginTop: Display.w1(12),
    width: contants.WINDOW.width - Display.w1(32),
    backgroundColor: '#fff',
    borderRadius: Display.w1(12)
  },
  iconBox: {
    width: Display.w1(32),
    height: Display.w1(32)
  }
})

export default curStyles