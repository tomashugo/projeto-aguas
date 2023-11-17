import { AbstractControl, ValidationErrors, ValidatorFn } from  "@angular/forms"

export  const  ColectorValidator:  ValidatorFn  = (control:AbstractControl):  ValidationErrors |  null  =>{
  let dados_coletores = control.get('dados_coletores')?.value
  let qt_coletores = control.get('qt_coletores')?.value

  dados_coletores = dados_coletores?.split('\n')
  dados_coletores = dados_coletores?.filter((item: string) => item != '')
  dados_coletores = dados_coletores?.filter((item:string) => {
    if (!item.includes(',')) return false

    let split_item = item.split(',')
    if (split_item.length === 2 && split_item[0] != '' && split_item[1] != '') {
        return true
    }
    else {
        return false
    }
  })

  if (qt_coletores !== null && Array.isArray(dados_coletores)) {
    if (parseInt(qt_coletores) !== dados_coletores?.length) {
      const collectorValidatorError = { qt_coletores, qt_dados_coletores: dados_coletores.length }

      return {
          collectorValidatorError
      }
    }
    return null
  }
  
  return null
}

