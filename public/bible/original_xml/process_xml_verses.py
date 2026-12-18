import xml.etree.ElementTree as ET
import re
from pathlib import Path

def clean_verse_text(text):
    """
    Удаляет паттерны вида (число...) из текста.
    Удаляет всё между скобками, если после открывающей скобки стоит число.
    Если после ) идет пробел, он тоже удаляется.
    
    Примеры:
    - "(1) текст" -> "текст"
    - "(24:23) И поклялся" -> "И поклялся"
    - "Давида.(20-2)" -> "Давида."
    - "Текст (83-) слово" -> "Текст слово"
    """
    # Регулярное выражение: ( + число + любые символы (кроме )) + ) + опциональный пробел
    pattern = r'\(\d[^)]*\)\s?'
    return re.sub(pattern, '', text)

def process_xml_file(input_file, output_file=None):
    """
    Обрабатывает XML файл, удаляя паттерны (число) из тегов VERS.
    
    Args:
        input_file: путь к входному XML файлу
        output_file: путь к выходному файлу (если None, перезаписывает input_file)
    """
    if output_file is None:
        output_file = input_file
    
    # Регистрируем namespace для правильной работы с XML
    ET.register_namespace('', 'http://www.bibletechnologies.net/2003/OSIS/namespace')
    
    try:
        # Парсим XML файл
        tree = ET.parse(input_file)
        root = tree.getroot()
        
        # Находим все элементы с тегом 'VERS' (с учетом namespace)
        # Нужно учитывать, что элементы могут быть в разных namespace
        for elem in root.iter():
            # Проверяем, заканчивается ли тег на 'VERS'
            tag = elem.tag
            if tag.endswith('VERS') or tag == 'VERS':
                if elem.text:
                    original_text = elem.text
                    cleaned_text = clean_verse_text(original_text)
                    if original_text != cleaned_text:
                        elem.text = cleaned_text
                        print(f"Обработан VERS: {original_text[:50]}... -> {cleaned_text[:50]}...")
        
        # Сохраняем изменения
        tree.write(output_file, encoding='utf-8', xml_declaration=True)
        print(f"\nФайл успешно сохранен: {output_file}")
        
    except Exception as e:
        print(f"Ошибка при обработке файла: {e}")

if __name__ == "__main__":
    source_dir = Path(__file__).resolve().parent
    output_dir = source_dir.parent / "bibleguessr_xml"
    output_dir.mkdir(exist_ok=True)

    file_name = "Bible_English_NKJV.xml"
    process_xml_file(source_dir / file_name, output_dir / file_name)
